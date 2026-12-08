"use strict";
/*
  Responsável por representar a estrutura dos dados
  relacionados às tarefas de enfermagem do sistema.
*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.TarefaEnfermagem = void 0;
class TarefaEnfermagem {
    id;
    leito;
    descricao;
    horario_limite;
    concluida;
    ala_id;
    prioridade;
    constructor(props) {
        this.id = props.id;
        this.leito = props.leito;
        this.descricao = props.descricao;
        this.horario_limite = props.horario_limite;
        this.concluida = props.concluida ?? false;
        this.ala_id = props.ala_id;
        this.prioridade = props.prioridade ?? 'Normal';
    }
    concluir() {
        this.concluida = true;
    }
    estaAtrasado() {
        if (this.concluida === true) {
            return false;
        }
        const agora = new Date();
        const partesHorario = this.horario_limite.split(':');
        const horas = Number(partesHorario[0]);
        const minutos = Number(partesHorario[1]);
        const segundos = partesHorario[2] ? Number(partesHorario[2]) : 0;
        if (isNaN(horas) || isNaN(minutos)) {
            return false;
        }
        const dataLimite = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate(), horas, minutos, segundos);
        return agora.getTime() > dataLimite.getTime();
    }
}
exports.TarefaEnfermagem = TarefaEnfermagem;
//# sourceMappingURL=TarefaEnfermagem.js.map