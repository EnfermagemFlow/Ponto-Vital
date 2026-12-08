BEGIN;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
ALTER TABLE enfermeiros ADD COLUMN IF NOT EXISTS usuario VARCHAR(60);
ALTER TABLE enfermeiros ADD COLUMN IF NOT EXISTS sigla VARCHAR(3);
ALTER TABLE enfermeiros ADD COLUMN IF NOT EXISTS turno_padrao VARCHAR(60);
CREATE UNIQUE INDEX IF NOT EXISTS enfermeiros_usuario_unico ON enfermeiros (lower(usuario)) WHERE usuario IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS enfermeiros_email_ci ON enfermeiros (lower(email));
CREATE UNIQUE INDEX IF NOT EXISTS enfermeiros_coren_ci ON enfermeiros (lower(coren));
COMMIT;
