import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://voslnovyiuofwsklqgjr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZvc2xub3Z5aXVvZndza2xxZ2pyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3MjE2NTEsImV4cCI6MjA4ODI5NzY1MX0.HaanbDPmbPu998NRquTL-FB6XcBJKr_7cJP41Z2qfyE';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
