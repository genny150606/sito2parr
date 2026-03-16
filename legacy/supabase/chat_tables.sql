-- Tabella per rate limiting IP
CREATE TABLE IF NOT EXISTS chat_rate_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip text NOT NULL,
  count integer NOT NULL DEFAULT 1,
  window_start timestamptz NOT NULL DEFAULT now()
);

-- Indice per query veloce
CREATE INDEX IF NOT EXISTS idx_rate_limits_ip ON chat_rate_limits(ip, window_start);

-- RLS: solo la service role può leggere/scrivere
ALTER TABLE chat_rate_limits ENABLE ROW LEVEL SECURITY;
-- Nessuna policy pubblica — accesso solo da Edge Function con service role key

-- Tabella per raccogliere feedback qualità risposte
CREATE TABLE IF NOT EXISTS chat_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text,           -- ID sessione anonimo
  message_content text,      -- testo del messaggio bot (per analisi)
  rating integer CHECK (rating IN (1, -1)),  -- 1 = pollice su, -1 = giù
  created_at timestamptz DEFAULT now()
);

-- RLS: insert pubblico (no auth), select solo admin
ALTER TABLE chat_feedback ENABLE ROW LEVEL SECURITY;

-- Permetti a chiunque (anon) di inserire feedback
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'chat_feedback' AND policyname = 'anon_insert'
    ) THEN
        CREATE POLICY "anon_insert" ON chat_feedback FOR INSERT TO anon WITH CHECK (true);
    END IF;
END $$;

-- Permetti solo all'admin (autenticato) di leggere i feedback
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'chat_feedback' AND policyname = 'admin_read'
    ) THEN
        CREATE POLICY "admin_read" ON chat_feedback FOR SELECT USING (auth.role() = 'authenticated');
    END IF;
END $$;
