-- =====================================================================================================
-- 1. LIMPEZA DO AMBIENTE
-- =====================================================================================================
-- Remove as tabelas caso já existam, garantindo um ambiente limpo antes da criação.
-- Ordem de execução em banco novo: 1º schema.sql (DDL) e 2º seed.sql (DML).
-- Atenção: reexecutar a criação/limpeza apaga os dados existentes, e repetir o seed pode gerar duplicidade.
-- A ordem de exclusão importa: primeiro a tabela filha (tarefas_cuidado) que possui chaves estrangeiras.

DROP TABLE IF EXISTS tarefas_cuidado;
DROP TABLE IF EXISTS internacoes;
DROP TABLE IF EXISTS alas_hospitalares;
DROP TABLE IF EXISTS enfermeiros;

-- =====================================================================================================
-- 2. CRIAÇÃO DAS TABELAS (DDL)
-- =====================================================================================================

-- Tabela que armazena os profissionais de enfermagem com acesso ao sistema (Login)
CREATE TABLE enfermeiros (
  id SERIAL PRIMARY KEY,                                                     -- Identificador único gerado automaticamente
  nome VARCHAR(100) NOT NULL,                                                -- Nome completo do profissional
  coren VARCHAR(30) UNIQUE NOT NULL,                                         -- Registro profissional no COREN (pode ser usado no login)
  email VARCHAR(120) UNIQUE NOT NULL,                                        -- E-mail institucional para autenticação no login
  senha_hash VARCHAR(255) NOT NULL,                                          -- Hash da senha (nunca armazenar texto puro)
  categoria VARCHAR(30) NOT NULL DEFAULT 'Enfermeiro(a)'                     -- Categoria profissional na equipe
    CHECK (categoria IN ('Enfermeiro(a)', 'Técnico(a) de Enfermagem')),       -- Regra que limita as categorias válidas
  ativo BOOLEAN NOT NULL DEFAULT TRUE,                                       -- Indica se o profissional tem acesso ativo ao sistema
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP                              -- Data e hora de criação do cadastro
);

-- Tabela principal que armazena os setores / alas do hospital
CREATE TABLE alas_hospitalares (
  id SERIAL PRIMARY KEY,                                                     -- Identificador único gerado automaticamente
  nome VARCHAR(100) NOT NULL                                                 -- Nome da ala (ex.: UTI Geral, Pediatria)
);

-- Tabela que armazena as tarefas de cuidados de cada paciente / leito
CREATE TABLE tarefas_cuidado (
  id SERIAL PRIMARY KEY,                                                     -- Identificador único gerado automaticamente
  leito VARCHAR(100) NOT NULL,                                               -- Número do leito e identificação do paciente
  descricao TEXT NOT NULL,                                                   -- Descrição da tarefa de cuidado a ser realizada
  horario_limite TIME NOT NULL,                                              -- Horário máximo previsto para execução da tarefa
  concluida BOOLEAN NOT NULL DEFAULT FALSE,                                  -- Status de conclusão (FALSE = PENDENTE, TRUE = CONCLUÍDA)
  ala_id INTEGER NOT NULL,                                                   -- Chave estrangeira que vincula a tarefa a uma ala
  enfermeiro_id INTEGER,                                                     -- Chave estrangeira que vincula a tarefa ao enfermeiro logado
  prioridade VARCHAR(20) NOT NULL DEFAULT 'Normal'                           -- Nível de urgência da tarefa
    CHECK (prioridade IN ('Baixa', 'Normal', 'Média', 'Alta')),              -- Regra que limita os valores aceitos para prioridade
  status_paciente VARCHAR(30) NOT NULL DEFAULT 'Internado'                   -- Situação clínica atual do paciente no leito
    CHECK (status_paciente IN ('Internado', 'Em Alta', 'Alta Concluida')),   -- Regra que limita os status válidos
  responsavel_turno VARCHAR(100),                                            -- Nome e turno do profissional responsável
  data DATE DEFAULT CURRENT_DATE,
  paciente VARCHAR(100),
  tipo VARCHAR(20),
  observacoes_alerta TEXT,                                                   -- Notas adicionais ou alertas clínicos importantes

  -- Definição do relacionamento com a tabela alas_hospitalares
  CONSTRAINT fk_ala
    FOREIGN KEY (ala_id)
    REFERENCES alas_hospitalares(id)
    ON DELETE CASCADE,                                                       -- Exclui as tarefas automaticamente se a ala for removida

  -- Definição do relacionamento com a tabela enfermeiros
  CONSTRAINT fk_enfermeiro
    FOREIGN KEY (enfermeiro_id)
    REFERENCES enfermeiros(id)
    ON DELETE SET NULL                                                       -- Mantém a tarefa no histórico se o cadastro for removido
);