/**
 * Seed script for Supabase `base_courses` table.
 *
 * Reads optional Role-2 JSON files from `docs/schema-examples/*.sample.json` if present,
 * falling back to `supabase/seed/base_courses_data.js`.
 *
 * Usage:
 *   node supabase/seed/seed_base_courses.js
 * (Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env or environment)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { BASE_COURSES_SEED, buildBaseCourseRow } from './base_courses_data.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../..');
const backendRequire = createRequire(path.join(repoRoot, 'backend', 'package.json'));

const dotenv = backendRequire('dotenv');
const { createClient } = backendRequire('@supabase/supabase-js');

dotenv.config({ path: path.join(repoRoot, 'backend', '.env') });

const SAMPLE_FILE_MAP = {
  GT1: 'giai-tich-1.sample.json',
  DS: 'dai-so.sample.json',
  GT2: 'giai-tich-2.sample.json'
};

function loadMergedCourses() {
  const schemaDir = path.join(repoRoot, 'docs', 'schema-examples');
  return BASE_COURSES_SEED.map((fallback) => {
    const fileName = SAMPLE_FILE_MAP[fallback.code];
    const filePath = fileName ? path.join(schemaDir, fileName) : null;
    if (filePath && fs.existsSync(filePath)) {
      try {
        const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        console.log(`[seed] Loaded Role 2 sample file: ${fileName}`);
        return { ...fallback, ...raw, id: fallback.id };
      } catch (err) {
        console.warn(`[seed] Could not parse ${fileName}, using built-in seed:`, err.message);
      }
    }
    return fallback;
  });
}

async function run() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend/.env');
    process.exit(1);
  }

  const supabase = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  const courses = loadMergedCourses();
  const rows = courses.map(buildBaseCourseRow);

  for (const row of rows) {
    const { error } = await supabase
      .from('base_courses')
      .upsert(row, { onConflict: 'code' });

    if (error) {
      console.error(`[seed] Failed to upsert ${row.code} (${row.title}):`, error.message);
      process.exit(1);
    }

    console.log(
      `[seed] Upserted ${row.code} — ${row.title} (${row.chapter_count} chapters, ${row.topic_count} topics, ${row.estimated_total_minutes} mins)`
    );
  }

  console.log('[seed] All base_courses seeded successfully.');
}

run().catch((err) => {
  console.error('[seed] Fatal error:', err);
  process.exit(1);
});
