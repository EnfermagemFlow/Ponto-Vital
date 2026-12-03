/*
  Responsável por representar a estrutura dos dados
  relacionados às tarefas de enfermagem do sistema.
*/

export interface TarefaEnfermagemProps {
  id?: number;
  leito: string;
  descricao: string;
  horario_limite: string;
  concluida?: boolean;
  ala_id: number;
  prioridade?: string;
}

export class TarefaEnfermagem {
  public readonly id?: number;
  public leito: string;
  public descricao: string;
  public horario_limite: string;
  public concluida: boolean;
  public ala_id: number;
  public prioridade: string;

  constructor(props: TarefaEnfermagemProps){
    this.id = props.id;
    this.leito = props.leito;
    this.descricao = props.descricao;
    this.horario_limite = props.horario_limite;
    this.concluida = props.concluida ?? false;
    this.ala_id = props.ala_id;
    this.prioridade = props.prioridade ?? 'Normal';
  }

  public concluir(): void {
    this.concluida = true;
  }

  public estaAtrasado(): boolean {
    if(this.concluida === true){
      return false;
    }

    const agora = new Date();
    const partesHorario = this.horario_limite.split(':');
    const horas = Number(partesHorario[0]);
    const minutos = Number(partesHorario[1]);
    const segundos = partesHorario[2] ? Number(partesHorario[2]) : 0;

    if(isNaN(horas)||isNaN(minutos)){
      return false;
    }

    const dataLimite = new Date(
      agora.getFullYear(),
      agora.getMonth(),
      agora.getDate(),
      horas,
      minutos,
      segundos
    );

    return agora.getTime() > dataLimite.getTime();
  }
}

