/*
  Responsável por representar a estrutura dos dados
  relacionados às escalas de plantão dos profissionais.
*/
import { TarefaEnfermagem } from "./TarefaEnfermagem";

export class EscalaPlantao {
  private tarefas: TarefaEnfermagem[] = [];

  constructor(tarefasIniciais: TarefaEnfermagem[] = []){
    this.tarefas = tarefasIniciais;
  }

  public adicionarTarefa(tarefa: TarefaEnfermagem): void{
    this.tarefas.push(tarefa);
  }

  public listarTarefas(): TarefaEnfermagem[] {
    return [...this.tarefas];
  }

  public filtrarPorAla(alaId: number): TarefaEnfermagem[]{
    return this.tarefas.filter((tarefa) => tarefa.ala_id === alaId);
  }

  public filtrarPorStatus(concluida: boolean): TarefaEnfermagem[]{
    return this.tarefas.filter((tarefa) => tarefa.concluida === concluida);
  }

  public concluirTarefaPorId(id: number): boolean{
    const tarefa = this.tarefas.find((t) => t.id === id);
    if(!tarefa){
      return false;
    }
    tarefa.concluir();
    return true;
  }

  public calcularPercentualConclusao(): number{
    if(this.tarefas.length === 0){
      return 0;
    }

    const totalConcluidas = this.tarefas.filter((tarefa) => tarefa.concluida).length;
    const percentual = (totalConcluidas / this.tarefas.length) * 100;

    return Math.round(percentual * 100) / 100;
  }

  public obterResumoIndicadores(){
    const total = this.tarefas.length;
    const concluidas = this.tarefas.filter((t) => t.concluida).length;
    const atrasadas = this.tarefas.filter((t) => t.estaAtrasado()).length;
    const pendentes = total - concluidas;

    return {
      total,
      concluidas,
      pendentes,
      atrasadas,
      percentualConclusao: this.calcularPercentualConclusao()
    };
  }
}
