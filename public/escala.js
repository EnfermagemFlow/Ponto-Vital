 function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }// =====================================================================
// MODELAGEM ORIENTADA A OBJETOS (briefing, seção 2)
// Classes: TarefaEnfermagem e EscalaPlantao
// =====================================================================


































































/** Data local no formato AAAA-MM-DD. */
function dataIso(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dataHoje() {
  return dataIso(new Date());
}

/** Soma (ou subtrai) dias de uma data AAAA-MM-DD. */
function somarDias(iso, dias) {
  const [a, m, d] = iso.split("-").map(Number);
  return dataIso(new Date(a, m - 1, d + dias));
}

function horaAtual(agora) {
  return (
    String(agora.getHours()).padStart(2, "0") + ":" + String(agora.getMinutes()).padStart(2, "0")
  );
}

class TarefaEnfermagem {
  
  
  
  
  
  

  constructor(
      id,
     leito,
     descricao,
     horarioLimite,
     concluida,
     alaId,
    extras = {}
  ) {;this.id = id;this.leito = leito;this.descricao = descricao;this.horarioLimite = horarioLimite;this.concluida = concluida;this.alaId = alaId;
    this.data = _nullishCoalesce(extras.data, () => ( dataHoje()));
    this.paciente = _nullishCoalesce(extras.paciente, () => ( ""));
    this.responsavel = _nullishCoalesce(extras.responsavel, () => ( ""));
    this.prioridade = _nullishCoalesce(extras.prioridade, () => ( "normal"));
    this.tipo = _nullishCoalesce(extras.tipo, () => ( TarefaEnfermagem.inferirTipo(descricao)));
    this.finalizadoEm = extras.finalizadoEm;
  }

  /** Se a API não informar o tipo, adivinha pela descrição (só para as abas). */
  static inferirTipo(descricao) {
    if (/sinais vitais|aferi|monitor/i.test(descricao)) return "sinais";
    if (/curativo/i.test(descricao)) return "curativo";
    return "medicacao";
  }

  /** Converte o JSON da API em um objeto da classe. */
  static deDTO(dto) {
    return new TarefaEnfermagem(
      dto.id,
      dto.leito,
      dto.descricao,
      dto.horario_limite,
      dto.concluida,
      dto.ala_id,
      { data: dto.data ? dto.data.slice(0, 10) : undefined, paciente: dto.paciente, responsavel: dto.responsavel, prioridade: dto.prioridade, tipo: dto.tipo }
    );
  }

  /** RF02: marca o cuidado como realizado. */
  concluir(agora = new Date()) {
    this.concluida = true;
    this.finalizadoEm = horaAtual(agora);
  }

   limite(agora) {
    const [hora, minuto] = this.horarioLimite.split(":").map(Number);
    const [ano, mes, dia] = this.data.split("-").map(Number);
    return new Date(ano, mes - 1, dia, hora, minuto, 0, 0);
  }

  /** RF03: true se o horário limite já passou e a tarefa não foi concluída. */
  estaAtrasada(agora = new Date()) {
    if (this.concluida) return false;
    return agora.getTime() > this.limite(agora).getTime();
  }

  /** Quantos minutos passaram do horário limite (0 se não está atrasada). */
  minutosDeAtraso(agora = new Date()) {
    if (!this.estaAtrasada(agora)) return 0;
    return Math.floor((agora.getTime() - this.limite(agora).getTime()) / 60000);
  }

  status(agora = new Date()) {
    if (this.concluida) return "concluida";
    return this.estaAtrasada(agora) ? "atrasada" : "no-prazo";
  }
}

class EscalaPlantao {constructor() { EscalaPlantao.prototype.__init.call(this); }
   __init() {this.tarefas = []}

  definirTarefas(lista) {
    this.tarefas = lista;
  }

  adicionar(tarefa) {
    this.tarefas.push(tarefa);
  }

  /** Cópia da lista completa (usada pelas telas Visão Geral, Pacientes e Relatórios). */
  todas(de = null, ate = null) {
    return this.tarefas.filter((t) => (de === null || t.data >= de) && (ate === null || t.data <= ate));
  }

  buscar(id) {
    return this.tarefas.find((t) => t.id === id);
  }

  /** Conclui a tarefa pelo id. Retorna false se o id não existir. */
  concluir(id) {
    const tarefa = this.buscar(id);
    if (!tarefa) return false;
    tarefa.concluir();
    return true;
  }

  /** RF04: filtra por ala e/ou por status. */
  listar(filtro, agora = new Date()) {
    return this.tarefas.filter((t) => {
      const alaOk = filtro.alaId === null || t.alaId === filtro.alaId;
      const periodoOk = (filtro.de === null || t.data >= filtro.de) && (filtro.ate === null || t.data <= filtro.ate);
      let statusOk = true;
      switch (filtro.status) {
        case "concluida": statusOk = t.concluida; break;
        case "pendente": statusOk = !t.concluida; break;
        case "atrasada": statusOk = t.estaAtrasada(agora); break;
        case "no-prazo": statusOk = t.status(agora) === "no-prazo"; break;
        case "medicacao": statusOk = t.tipo === "medicacao"; break;
        case "sinais": statusOk = t.tipo === "sinais"; break;
      }
      return alaOk && periodoOk && statusOk;
    });
  }

  /** Tarefas que entram nos indicadores (unidade + período, sem as fechadas no "✕"). */
   escopo(e) {
    return this.todas(e.de, e.ate).filter(
      (t) => (e.alaId === null || t.alaId === e.alaId) && !(_nullishCoalesce(_optionalChain([e, 'access', _ => _.excluir, 'optionalAccess', _2 => _2.has, 'call', _3 => _3(t.id)]), () => ( false)))
    );
  }

  /** Percentual de conclusão (0 a 100) das tarefas do escopo. */
  percentualConclusao(e = { alaId: null, de: null, ate: null }) {
    const lista = this.escopo(e);
    if (lista.length === 0) return 0;
    return Math.round((lista.filter((t) => t.concluida).length / lista.length) * 100);
  }

  /** Totais para os 4 cards de indicadores (Taxa, Críticos, Monitoramento, Concluídos). */
  resumo(agora = new Date(), e = { alaId: null, de: null, ate: null }) {
    const lista = this.escopo(e);
    const concluidas = lista.filter((t) => t.concluida).length;
    const atrasadas = lista.filter((t) => t.estaAtrasada(agora)).length;
    return { total: lista.length, concluidas, atrasadas, noPrazo: lista.length - concluidas - atrasadas };
  }
}
