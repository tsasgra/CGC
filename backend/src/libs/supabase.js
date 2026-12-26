import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';

let supabaseClient = null;

export function isSupabaseConfigured() {
  if (env.dbDriver === 'memory' || env.isTest) return false;
  if (env.dbDriver === 'supabase') {
    return Boolean(env.supabaseUrl && env.supabaseServiceRoleKey);
  }
  return Boolean(env.supabaseUrl && env.supabaseServiceRoleKey);
}

export function getSupabaseClient() {
  if (!isSupabaseConfigured()) return null;
  if (!supabaseClient) {
    supabaseClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    });
  }
  return supabaseClient;
}
