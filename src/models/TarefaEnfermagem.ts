/*
  Responsável por representar a estrutura dos dados
  relacionados às tarefas de enfermagem do sistema.
*/

export interface TarefaEnfermagemProps {
  id?: number;
  leito: string;
  descrição: string;
  horario_limite: string;
  concluida?: boolean;
  ala_id: number;
  prioridade?: string;
}
