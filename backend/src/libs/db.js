import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getSupabaseClient, isSupabaseConfigured } from './supabase.js';
import { BASE_COURSES_SEED, buildBaseCourseRow } from '../data/baseCoursesSeed.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../../..');

const TABLES = [
  'users',
  'refresh_tokens',
  'password_reset_tokens',
  'onboarding_profiles',
  'schedule_templates',
  'schedule_overrides',
  'base_courses',
  'courses',
  'course_documents',
  'roadmap_topics',
  'checkpoints',
  'assessment_attempts',
  'background_jobs',
  'document_chunks'
];

const memoryStore = new Map();
const memoryStorage = new Map();

function loadInitialBaseCourses() {
  const sampleMap = {
    GT1: 'giai-tich-1.sample.json',
    DS: 'dai-so.sample.json',
    GT2: 'giai-tich-2.sample.json'
  };
  const schemaDir = path.join(repoRoot, 'docs', 'schema-examples');
  const nowIso = new Date().toISOString();

  return BASE_COURSES_SEED.map((fallback) => {
    let source = fallback;
    const fileName = sampleMap[fallback.code];
    const filePath = fileName ? path.join(schemaDir, fileName) : null;
    if (filePath && fs.existsSync(filePath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        source = { ...fallback, ...parsed, id: fallback.id };
      } catch {
        // Fallback to built-in seed
      }
    }
    const row = buildBaseCourseRow(source);
    return { ...row, created_at: nowIso, updated_at: nowIso };
  });
}

export function resetMemoryDb() {
  memoryStore.clear();
  memoryStorage.clear();
  for (const t of TABLES) {
    memoryStore.set(t, []);
  }
  memoryStore.set('base_courses', loadInitialBaseCourses());
}

resetMemoryDb();

function clone(val) {
  return val === undefined ? undefined : structuredClone(val);
}

function matchesCondition(rowValue, cond) {
  if (cond === null) return rowValue === null || rowValue === undefined;
  if (typeof cond !== 'object' || Array.isArray(cond)) {
    return rowValue === cond;
  }
  if ('eq' in cond && rowValue !== cond.eq) return false;
  if ('neq' in cond && rowValue === cond.neq) return false;
  if ('gt' in cond && !(rowValue > cond.gt)) return false;
  if ('gte' in cond && !(rowValue >= cond.gte)) return false;
  if ('lt' in cond && !(rowValue < cond.lt)) return false;
  if ('lte' in cond && !(rowValue <= cond.lte)) return false;
  if ('in' in cond && !cond.in.includes(rowValue)) return false;
  if ('isNull' in cond) {
    const isNull = rowValue === null || rowValue === undefined;
    if (cond.isNull !== isNull) return false;
  }
  if ('ilike' in cond) {
    const pattern = String(cond.ilike).replace(/%/g, '').toLowerCase();
    if (!String(rowValue || '').toLowerCase().includes(pattern)) return false;
  }
  return true;
}

function matchesWhere(row, where = {}) {
  for (const [key, cond] of Object.entries(where || {})) {
    if (cond === undefined) continue;
    if (!matchesCondition(row[key], cond)) return false;
  }
  return true;
}

function applySupabaseWhere(query, where = {}) {
  let q = query;
  for (const [key, cond] of Object.entries(where || {})) {
    if (cond === undefined) continue;
    if (cond === null) {
      q = q.is(key, null);
    } else if (typeof cond !== 'object' || Array.isArray(cond)) {
      q = q.eq(key, cond);
    } else {
      if ('eq' in cond) q = q.eq(key, cond.eq);
      if ('neq' in cond) q = q.neq(key, cond.neq);
      if ('gt' in cond) q = q.gt(key, cond.gt);
      if ('gte' in cond) q = q.gte(key, cond.gte);
      if ('lt' in cond) q = q.lt(key, cond.lt);
      if ('lte' in cond) q = q.lte(key, cond.lte);
      if ('in' in cond) q = q.in(key, cond.in);
      if ('isNull' in cond) q = cond.isNull ? q.is(key, null) : q.not(key, 'is', null);
      if ('ilike' in cond) q = q.ilike(key, cond.ilike);
    }
  }
  return q;
}

function throwDbError(table, action, error) {
  if (error?.code === '23505') {
    throw new AppError(409, 'Dữ liệu đã tồn tại (trùng khóa duy nhất)', null, 'DUPLICATE_KEY');
  }
  throw new AppError(500, `Lỗi database (${table}.${action}): ${error?.message || 'Unknown error'}`, null, 'DB_ERROR');
}

function cascadeDeleteMemory(table, deletedRows) {
  if (!deletedRows.length) return;
  const ids = deletedRows.map((r) => r.id);
  if (table === 'courses') {
    for (const child of ['course_documents', 'roadmap_topics', 'checkpoints', 'assessment_attempts', 'background_jobs', 'document_chunks']) {
      const list = memoryStore.get(child) || [];
      memoryStore.set(child, list.filter((r) => !ids.includes(r.course_id)));
    }
  } else if (table === 'users') {
    for (const child of ['refresh_tokens', 'password_reset_tokens', 'onboarding_profiles', 'schedule_templates', 'schedule_overrides', 'courses', 'course_documents', 'assessment_attempts', 'background_jobs', 'document_chunks']) {
      const list = memoryStore.get(child) || [];
      memoryStore.set(child, list.filter((r) => !ids.includes(r.user_id)));
    }
  } else if (table === 'course_documents') {
    const chunks = memoryStore.get('document_chunks') || [];
    memoryStore.set('document_chunks', chunks.filter((r) => !ids.includes(r.document_id)));
  }
}

export const db = {
  isSupabaseMode() {
    return isSupabaseConfigured();
  },

  async findMany(table, where = {}, options = {}) {
    const supabase = getSupabaseClient();
    if (supabase) {
      let q = supabase.from(table).select('*');
      q = applySupabaseWhere(q, where);
      if (options.orderBy) {
        q = q.order(options.orderBy, { ascending: options.ascending !== false });
      }
      if (typeof options.offset === 'number' && typeof options.limit === 'number') {
        q = q.range(options.offset, options.offset + options.limit - 1);
      } else if (typeof options.limit === 'number') {
        q = q.limit(options.limit);
      }
      const { data, error } = await q;
      if (error) throwDbError(table, 'findMany', error);
      return data || [];
    }

    let rows = (memoryStore.get(table) || []).filter((r) => matchesWhere(r, where));
    if (options.orderBy) {
      const col = options.orderBy;
      const dir = options.ascending === false ? -1 : 1;
      rows = [...rows].sort((a, b) => {
        const av = a[col];
        const bv = b[col];
        if (av === bv) return 0;
        if (av === null || av === undefined) return 1;
        if (bv === null || bv === undefined) return -1;
        return av > bv ? dir : -dir;
      });
    }
    const start = options.offset || 0;
    const end = typeof options.limit === 'number' ? start + options.limit : undefined;
    return rows.slice(start, end).map(clone);
  },

  async findOne(table, where = {}) {
    const rows = await this.findMany(table, where, { limit: 1 });
    return rows[0] || null;
  },

  async count(table, where = {}) {
    const supabase = getSupabaseClient();
    if (supabase) {
      let q = supabase.from(table).select('*', { count: 'exact', head: true });
      q = applySupabaseWhere(q, where);
      const { count, error } = await q;
      if (error) throwDbError(table, 'count', error);
      return count || 0;
    }
    return (memoryStore.get(table) || []).filter((r) => matchesWhere(r, where)).length;
  },

  async insert(table, data) {
    const rows = await this.insertMany(table, [data]);
    return rows[0];
  },

  async insertMany(table, rows) {
    if (!rows || rows.length === 0) return [];
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase.from(table).insert(rows).select('*');
      if (error) throwDbError(table, 'insertMany', error);
      return data || [];
    }

    const nowIso = new Date().toISOString();
    const list = memoryStore.get(table) || [];
    const inserted = rows.map((row) => {
      const item = {
        id: row.id || crypto.randomUUID(),
        ...clone(row),
        created_at: row.created_at || nowIso,
        updated_at: row.updated_at || nowIso
      };
      list.push(item);
      return clone(item);
    });
    memoryStore.set(table, list);
    return inserted;
  },

  async update(table, where, patch) {
    const supabase = getSupabaseClient();
    if (supabase) {
      let q = supabase.from(table).update(patch);
      q = applySupabaseWhere(q, where);
      const { data, error } = await q.select('*');
      if (error) throwDbError(table, 'update', error);
      return data || [];
    }

    const nowIso = new Date().toISOString();
    const list = memoryStore.get(table) || [];
    const updated = [];
    for (let i = 0; i < list.length; i += 1) {
      if (matchesWhere(list[i], where)) {
        list[i] = { ...list[i], ...clone(patch), updated_at: nowIso };
        updated.push(clone(list[i]));
      }
    }
    return updated;
  },

  async updateOne(table, where, patch) {
    const rows = await this.update(table, where, patch);
    return rows[0] || null;
  },

  async upsert(table, data, conflictColumns) {
    const cols = Array.isArray(conflictColumns) ? conflictColumns : [conflictColumns];
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data: result, error } = await supabase
        .from(table)
        .upsert(data, { onConflict: cols.join(',') })
        .select('*')
        .single();
      if (error) throwDbError(table, 'upsert', error);
      return result;
    }

    const where = {};
    for (const c of cols) {
      where[c] = data[c];
    }
    const existing = await this.findOne(table, where);
    if (existing) {
      return this.updateOne(table, { id: existing.id }, data);
    }
    return this.insert(table, data);
  },

  async remove(table, where) {
    const supabase = getSupabaseClient();
    if (supabase) {
      let q = supabase.from(table).delete();
      q = applySupabaseWhere(q, where);
      const { data, error } = await q.select('id');
      if (error) throwDbError(table, 'remove', error);
      return (data || []).length;
    }

    const list = memoryStore.get(table) || [];
    const keep = [];
    const removed = [];
    for (const row of list) {
      if (matchesWhere(row, where)) removed.push(row);
      else keep.push(row);
    }
    memoryStore.set(table, keep);
    cascadeDeleteMemory(table, removed);
    return removed.length;
  },

  async storageUpload({ bucket, storagePath, buffer, contentType }) {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.storage
        .from(bucket)
        .upload(storagePath, buffer, { contentType, upsert: true });
      if (error) {
        throw new AppError(500, `Lỗi tải tệp lên Supabase Storage: ${error.message}`, null, 'STORAGE_ERROR');
      }
      if (bucket === 'private-docs') {
        const { data: signed, error: signErr } = await supabase.storage
          .from(bucket)
          .createSignedUrl(storagePath, 3600);
        if (signErr) {
          throw new AppError(500, `Không tạo được signed URL: ${signErr.message}`, null, 'STORAGE_ERROR');
        }
        return { storagePath, publicUrl: signed.signedUrl };
      }
      const { data: pub } = supabase.storage.from(bucket).getPublicUrl(storagePath);
      return { storagePath, publicUrl: pub.publicUrl };
    }

    memoryStorage.set(`${bucket}/${storagePath}`, { buffer, contentType });
    const publicUrl = `${env.backendPublicUrl}/storage/${bucket}/${encodeURI(storagePath)}`;
    return { storagePath, publicUrl };
  },

  async storageDelete({ bucket, storagePaths }) {
    const paths = (Array.isArray(storagePaths) ? storagePaths : [storagePaths]).filter(Boolean);
    if (!paths.length) return;
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.storage.from(bucket).remove(paths);
      return;
    }
    for (const p of paths) {
      memoryStorage.delete(`${bucket}/${p}`);
    }
  },

  getMemoryStorageObject(bucket, storagePath) {
    return memoryStorage.get(`${bucket}/${storagePath}`) || null;
  }
};
