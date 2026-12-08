BEGIN;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS internacoes (
 id SERIAL PRIMARY KEY, ala_id INTEGER NOT NULL REFERENCES alas_hospitalares(id),
 leito VARCHAR(100) NOT NULL, paciente VARCHAR(100),
 status VARCHAR(30) NOT NULL DEFAULT 'Internado' CHECK (status IN ('Internado','Em Alta','Alta Concluida','Alta por recuperação','Óbito')),
 encerrado_em TIMESTAMPTZ, encerrado_por INTEGER REFERENCES enfermeiros(id)
);
ALTER TABLE tarefas_cuidado ADD COLUMN IF NOT EXISTS internacao_id INTEGER REFERENCES internacoes(id);
-- Não inferir identidade por nome ou leito: cada registro legado recebe identificação própria.
DO $$ DECLARE t RECORD; novo INTEGER; BEGIN
 FOR t IN SELECT * FROM tarefas_cuidado WHERE internacao_id IS NULL LOOP
 INSERT INTO internacoes(ala_id,leito,paciente,status) VALUES(t.ala_id,t.leito,t.paciente,t.status_paciente) RETURNING id INTO novo;
 UPDATE tarefas_cuidado SET internacao_id=novo WHERE id=t.id;
 END LOOP;
END $$;
ALTER TABLE tarefas_cuidado ALTER COLUMN internacao_id SET NOT NULL;
ALTER TABLE tarefas_cuidado DROP CONSTRAINT IF EXISTS tarefas_cuidado_status_paciente_check;
ALTER TABLE tarefas_cuidado ADD CONSTRAINT tarefas_cuidado_status_paciente_check CHECK (status_paciente IN ('Internado','Em Alta','Alta Concluida','Alta por recuperação','Óbito'));
CREATE INDEX IF NOT EXISTS tarefas_internacao_idx ON tarefas_cuidado(internacao_id);
COMMIT;
