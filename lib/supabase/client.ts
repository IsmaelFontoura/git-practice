import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Cliente de browser para a fase 2 (auth, sites, leads e CRM).
// Enquanto as variáveis de ambiente não estão configuradas, exporta null
// para que o app rode com dados mock sem quebrar.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  url && anon ? createClient(url, anon) : null;

export const isSupabaseConfigured = Boolean(url && anon);
