-- =====================================================================================================================================================================================================
-- 3. INSERÇÃO DE DADOS INICIAIS (DML / SEED)
-- =====================================================================================================================================================================================================

-- Cadastro inicial dos setores / alas do hospital (gera os IDs de 1 a 4)
INSERT INTO alas_hospitalares (nome) VALUES
('UTI Geral'),                                                                -- ID 1
('Enfermaria Clínica'),                                                       -- ID 2
('Pediatria'),                                                                -- ID 3  
('Pronto-Socorro');                                                           -- ID 4

-- Cadastro das tarefas de cuidado vinculadas às alas acima (massa de teste)

INSERT INTO tarefas_cuidado (
  leito, descricao, horario_limite, concluida, ala_id, prioridade, status_paciente, responsavel_turno, observacoes_alerta
) VALUES
('Leito 01 - João Silva', 'Administrar Dipirona 500mg EV', '06:00:00', FALSE, 1, 'Alta', 'Internado', 'Enf. Natalia - Turno Diurno', 'Medicação em atraso - verificar acesso venoso'),
('Leito 04 - Maria Souza', 'Troca de curativo pós-operatório abdominal', '07:30:00', FALSE, 2, 'Média', 'Internado', 'Téc. Rodrigo - Turno Diurno', NULL),
('Leito 02 - Pedro Santos', 'Preparar sumário de alta, orientações e liberação do leito', '09:30:00', FALSE, 2, 'Alta', 'Em Alta', 'Enf. Vitor - Turno Diurno', 'ALERTA DE ALTA: Paciente liberado pelo médico, aguarda retirada do acesso e limpeza do leito'),
('Leito 10 - Lucas Lima', 'Nebulização com soro fisiológico', '22:00:00', FALSE, 3, 'Normal', 'Internado', 'Téc. Dayangeles - Turno Noturno', NULL),
('Leito 05 - Carla Mendes', 'Coleta de sangue para hemograma', '23:30:00', FALSE, 4, 'Alta', 'Internado', 'Enf. Saulo - Turno Noturno', 'Urgente antes da passagem de plantão'),
('Leito 08 - Antônia Alves', 'Conferência de receitas e entrega de exames para saída', '11:00:00', TRUE, 2, 'Normal', 'Em Alta', 'Enf. Gilson - Turno Diurno', 'Alta concluída e leito higienizado');
