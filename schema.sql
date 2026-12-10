BEGIN;
CREATE TABLE IF NOT EXISTS cedi_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre varchar(80) NOT NULL,
  email varchar(254) UNIQUE NOT NULL,
  grupo varchar(2) NOT NULL,
  password_hash text NOT NULL
);
CREATE TABLE IF NOT EXISTS cedi_sessions (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES cedi_users ON DELETE CASCADE,
  expires_at timestamptz NOT NULL DEFAULT now() + interval '7 days'
);
CREATE INDEX IF NOT EXISTS session_expiry ON cedi_sessions(expires_at);
CREATE TABLE IF NOT EXISTS cedi_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES cedi_users ON DELETE CASCADE,
  titulo varchar(120) NOT NULL,
  category text NOT NULL,
  day date NOT NULL,
  starts time NOT NULL,
  ends time NOT NULL CHECK (ends > starts)
);
CREATE INDEX IF NOT EXISTS agenda_by_user ON cedi_events(user_id, day);
COMMIT;
