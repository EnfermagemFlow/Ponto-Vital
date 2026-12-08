-- =====================================================================================================
-- 3. INSERÇÃO DE DADOS INICIAIS (DML / SEED)
-- =====================================================================================================
-- Execute este arquivo após o schema.sql em um banco de dados vazio para evitar duplicidade.

-- Cadastro inicial dos profissionais de enfermagem para testes de login (gera os IDs de 1 a 6)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Cadastro inicial dos profissionais de enfermagem para testes de login (gera os IDs de 1 a 6)
INSERT INTO enfermeiros
(nome, coren, email, senha_hash, categoria)
VALUES
('Natalia Silva', 'COREN-CE 101101',                
'natalia@enfermagemflow.com',
crypt('NatyTeste@123', gen_salt('bf', 10)),
'Enfermeiro(a)'),

('Rodrigo Mendes', 'COREN-CE 202202',
'rodrigo@enfermagemflow.com',
crypt('RodrigoTeste@123', gen_salt('bf', 10)),
'Técnico(a) de Enfermagem'),

('Vitor Costa', 'COREN-CE 303303',
'vitor@enfermagemflow.com',
crypt('VitorTeste@123', gen_salt('bf', 10)),
'Enfermeiro(a)'),

('Dayanngelles Frazão', 'COREN-CE 404404',
'dayangeles@enfermagemflow.com',
crypt('DayangelesTeste@123', gen_salt('bf', 10)),
'Técnico(a) de Enfermagem'),

('Saulo Lima', 'COREN-CE 505505',
'saulo@enfermagemflow.com',
crypt('SauloTeste@123', gen_salt('bf', 10)),
'Enfermeiro(a)'),

('Gilson Rocha', 'COREN-CE 606606',
'gilson@enfermagemflow.com',
crypt('GilsonTeste@123', gen_salt('bf', 10)),
'Enfermeiro(a)');

UPDATE enfermeiros
SET senha_hash = CASE coren
    WHEN 'COREN-CE 101101'
        THEN crypt('NatyTeste@123', gen_salt('bf', 10))
    WHEN 'COREN-CE 202202'
        THEN crypt('RodrigoTeste@123', gen_salt('bf', 10))
    WHEN 'COREN-CE 303303'
        THEN crypt('VitorTeste@123', gen_salt('bf', 10))
    WHEN 'COREN-CE 404404'
        THEN crypt('DayangelesTeste@123', gen_salt('bf', 10))
    WHEN 'COREN-CE 505505'
        THEN crypt('SauloTeste@123', gen_salt('bf', 10))
    WHEN 'COREN-CE 606606'
        THEN crypt('GilsonTeste@123', gen_salt('bf', 10))
END
WHERE coren IN (
    'COREN-CE 101101',
    'COREN-CE 202202',
    'COREN-CE 303303',
    'COREN-CE 404404',
    'COREN-CE 505505',
    'COREN-CE 606606'
);              

-- Cadastro inicial dos setores / alas do hospital (gera os IDs de 1 a 4)
INSERT INTO alas_hospitalares (nome) VALUES
('UTI Geral'),                                                               -- ID 1
('Enfermaria Clínica'),                                                      -- ID 2
('Pediatria'),                                                               -- ID 3
('Pronto-Socorro');                                                          -- ID 4

-- Cadastro das tarefas de cuidado vinculadas às alas e aos enfermeiros acima (massa de teste)
INSERT INTO tarefas_cuidado (
  leito, descricao, horario_limite, concluida, ala_id, enfermeiro_id, prioridade, status_paciente, responsavel_turno, observacoes_alerta
) VALUES
('Leito 01 - João Silva', 'Administrar Dipirona 500mg EV', '06:00:00', FALSE, 1, 1, 'Alta', 'Internado', 'Enf. Natalia - Turno Diurno', 'Verificar acesso venoso antes da administração'),
('Leito 04 - Maria Souza', 'Troca de curativo pós-operatório abdominal', '07:30:00', FALSE, 2, 2, 'Média', 'Internado', 'Téc. Rodrigo - Turno Diurno', NULL),
('Leito 02 - Pedro Santos', 'Preparar sumário de alta, orientações e liberação do leito', '09:30:00', FALSE, 2, 3, 'Alta', 'Em Alta', 'Enf. Vitor - Turno Diurno', 'ALERTA DE ALTA: Paciente liberado pelo médico, aguarda retirada do acesso e limpeza do leito'),
('Leito 10 - Lucas Lima', 'Nebulização com soro fisiológico', '22:00:00', FALSE, 3, 4, 'Normal', 'Internado', 'Téc. Dayangeles - Turno Noturno', NULL),
('Leito 05 - Carla Mendes', 'Coleta de sangue para hemograma', '23:30:00', FALSE, 4, 5, 'Alta', 'Internado', 'Enf. Saulo - Turno Noturno', 'Urgente antes da passagem de plantão'),
('Leito 08 - Antônia Alves', 'Conferência de receitas e entrega de exames para saída', '11:00:00', TRUE, 2, 6, 'Normal', 'Alta Concluida', 'Enf. Gilson - Turno Diurno', 'Alta concluída e leito higienizado');