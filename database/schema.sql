-- ======================================================================================================================================================================================================
-- 1. LIMPEZA DO AMBIENTE
-- ======================================================================================================================================================================================================
-- Remove as tabelas caso já existam, garantindo um ambiente limpo antes da criação.
-- A ordem importa: primeiro a tabela filha (tarefas_cuidados) que possui chave estrangeira.

DROP TABLE IF EXISTS tarefas_cuidado;
DROP TABLE IF EXISTS alas_hospitalares;

-- =====================================================================================================================================================================================================
-- 2. CRIAÇÃO DAS TABELAS (DDL)
-- =====================================================================================================================================================================================================

-- Tabela principal que armazena os setores / alas do hospital 

CREATE TABLE alas_hospitalares (
  id SERIAL PRIMARY KEY,            --Identificador único gerado automaticamente
  nome VARCHAR(100) NOT NULL        --Nome da ala (ex: UTI Geral , Pediatria)
);


-- Tabela que armazena as tarefas de cuidados de cada paciente / leito 

CREATE TABLE tarefas_cuidado (                                                   
  id SERIAL PRIMARY KEY,                                                      
  leito VARCHAR(100) NOT NULL,                                               -- Identificador único gerado automaticamente
  descricao TEXT NOT NULL,                                                   -- Número do leito e identificaçaõ do paciente 
  horario_limite TIME NOT NULL,                                              -- Horário máximo previsto para execução da tarefa
  concluida BOOLEAN NOT NULL DEFAULT FALSE,                                  -- Status de conclusão (FALSE = PENDENTE, TRUE = CONCLUÍDA)
  ala_id INTEGER NOT NULL,                                                   -- Chave estrangeira que vincula a tarefa a uma ala
  prioridade VARCHAR(20) NOT NULL DEFAULT 'Normal'                           -- Nível de urgência da tarefa 
    CHECK (prioridade IN ('Baixa', 'Normal', 'Média', 'Alta')),              -- Regra que limita os valores aceitos para prioridade
  status_paciente VARCHAR(30) NOT NULL DEFAULT 'Internado'                   -- Situação clínica atual do paciente no leito
    CHECK (status_paciente IN ('Internado', 'Em Alta', 'Alta Concluida')),   -- Regra que limita os status válidos 
  responsavel_turno VARCHAR(100),                                            -- Nome e turno do profissional responsável  
  observacoes_alerta TEXT,                                                   -- Notas adicionais ou alertas clínicos importantes

-- Definição do relacionamento com a tabela alas_hospitalares

  CONSTRAINT fk_ala
  FOREIGN KEY (ala_id)
  REFERENCES alas_hospitalares(id)
  ON DELETE CASCADE                                                           -- Exclui as tarefas automaticamente se a ala for removida
);