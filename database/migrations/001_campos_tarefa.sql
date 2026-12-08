-- Migração não destrutiva. Executar uma vez antes de iniciar a versão revisada.
BEGIN;
ALTER TABLE tarefas_cuidado ADD COLUMN IF NOT EXISTS data DATE;
ALTER TABLE tarefas_cuidado ADD COLUMN IF NOT EXISTS paciente VARCHAR(100);
ALTER TABLE tarefas_cuidado ADD COLUMN IF NOT EXISTS tipo VARCHAR(20);
ALTER TABLE tarefas_cuidado ALTER COLUMN data SET DEFAULT CURRENT_DATE;
COMMIT;
