DROP TABLE IF EXISTS tarefas_cuidado;
DROP TABLE IF EXISTS alas_hospitalares;

CREATE TABLE alas_hospitalares (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL
);

CREATE TABLE tarefas_cuidado (
  id SERIAL PRIMARY KEY,
  leito VARCHAR(100) NOT NULL,
  descricao TEXT NOT NULL,
  horario_limite TIME NOT NULL,
  concluida BOOLEAN NOT NULL DEFAULT FALSE,
  ala_id INTEGER NOT NULL,
  prioridade VARCHAR(20) NOT NULL DEFAULT 'Normal'
    CHECK (prioridade IN ('Baixa', 'Normal', 'Média', 'Alta')),
  status_paciente VARCHAR(30) NOT NULL DEFAULT 'Internado'
    CHECK (status_paciente IN ('Internado', 'Em Alta', 'Alta Concluida')),
  responsavel_turno VARCHAR(100),
  observacoes_alerta TEXT,

  CONSTRAINT fk_ala
  FOREIGN KEY (ala_id)
  REFERENCES alas_hospitalares(id)
  ON DELETE CASCADE
);