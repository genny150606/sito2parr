import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Variabili ambiente Supabase mancanti: VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY sono richieste.');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
