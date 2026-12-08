// =====================================================================
// MODELAGEM ORIENTADA A OBJETOS (briefing, seção 2)
// Classes: TarefaEnfermagem e EscalaPlantao
// =====================================================================

type Prioridade = "baixa" | "normal" | "media" | "alta";
type TipoCuidado = "medicacao" | "curativo" | "sinais";
type StatusTarefa = "concluida" | "atrasada" | "no-prazo";
type FiltroStatus =
  | "todos"
  | "pendente"
  | "concluida"
  | "atrasada"
  | "no-prazo"
  | "medicacao"
  | "sinais";

/** Formato que a API (Express/PostgreSQL) devolve para cada tarefa. */
interface TarefaDTO {
  internacao_id?: number;
  status_paciente?: string;
  id: number;
  leito: string;
  descricao: string;
  horario_limite: string; // "HH:MM" ou "HH:MM:SS" (coluna TIME do Postgres)
  data?: string; // "AAAA-MM-DD" (opcional: se faltar, vale "hoje")
  concluida: boolean;
  ala_id: number;
  // Campos opcionais (o briefing fala em "leito/paciente", responsável e prioridade)
  paciente?: string;
  responsavel?: string;
  prioridade?: Prioridade;
  tipo?: TipoCuidado;
}

/** Formato da tabela alas_hospitalares. */
interface Ala {
  id: number;
  nome: string;
}

interface FiltroEscala {
  alaId: number | null; // null = todas as alas
  status: FiltroStatus;
  de: string | null; // período: data inicial "AAAA-MM-DD" (null = sem limite)
  ate: string | null; // período: data final "AAAA-MM-DD" (null = sem limite)
}

/** O que entra nos indicadores: unidade + período, sem os cards fechados no "✕". */
interface EscopoEscala {
  alaId: number | null;
  de: string | null;
  ate: string | null;
  excluir?: Set<number>;
}

interface ResumoPlantao {
  total: number;
  concluidas: number;
  atrasadas: number;
  noPrazo: number;
}

interface ExtrasTarefa {
  internacao_id?: number;
  status_paciente?: string;
  data?: string;
  paciente?: string;
  responsavel?: string;
  prioridade?: Prioridade;
  tipo?: TipoCuidado;
  finalizadoEm?: string; // "HH:MM"
}

const PRIORIDADES_VALIDAS: readonly Prioridade[] = ["baixa", "normal", "media", "alta"];

function ehPrioridadeValida(valor: string): valor is Prioridade {
  return (PRIORIDADES_VALIDAS as readonly string[]).includes(valor);
}

/** Compatibiliza valores de prioridade entre front-end, API e PostgreSQL (com/sem acento ou caixa alta). */
function normalizarPrioridade(valor: unknown): Prioridade | null {
  const limpo = String(valor ?? "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  if (limpo === "urgente" || limpo === "critica") return "alta";
  return ehPrioridadeValida(limpo) ? limpo : null;
}

/** Data local no formato AAAA-MM-DD. */
function dataIso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dataHoje(): string {
  return dataIso(new Date());
}

/** Soma (ou subtrai) dias de uma data AAAA-MM-DD. */
function somarDias(iso: string, dias: number): string {
  const [a, m, d] = iso.split("-").map(Number);
  return dataIso(new Date(a, m - 1, d + dias));
}

function horaAtual(agora: Date): string {
  return (
    String(agora.getHours()).padStart(2, "0") + ":" + String(agora.getMinutes()).padStart(2, "0")
  );
}

class TarefaEnfermagem {
  public internacaoId?: number;
  public statusPaciente: string;
  get encerrada(): boolean { return ["Alta Concluida", "Alta por recuperação", "Óbito"].includes(this.statusPaciente); }
  public data: string;
  public paciente: string;
  public responsavel: string;
  public prioridade: Prioridade;
  public tipo: TipoCuidado;
  public finalizadoEm: string | undefined;

  constructor(
    public readonly id: number,
    public leito: string,
    public descricao: string,
    public horarioLimite: string,
    public concluida: boolean,
    public alaId: number,
    extras: ExtrasTarefa = {}
  ) {
    this.internacaoId = extras.internacao_id;
    this.statusPaciente = extras.status_paciente ?? "Internado";
    this.data = extras.data ?? dataHoje();
    this.paciente = extras.paciente ?? "";
    this.responsavel = extras.responsavel ?? "";
    this.prioridade = normalizarPrioridade(extras.prioridade) ?? "normal";
    this.tipo = extras.tipo ?? TarefaEnfermagem.inferirTipo(descricao);
    this.finalizadoEm = extras.finalizadoEm;
  }

  /** Se a API não informar o tipo, adivinha pela descrição (só para as abas). */
  static inferirTipo(descricao: string): TipoCuidado {
    if (/sinais vitais|aferi|monitor/i.test(descricao)) return "sinais";
    if (/curativo/i.test(descricao)) return "curativo";
    return "medicacao";
  }

  /** Converte o JSON da API em um objeto da classe. */
  static deDTO(dto: TarefaDTO): TarefaEnfermagem {
    return new TarefaEnfermagem(
      dto.id,
      dto.leito,
      dto.descricao,
      dto.horario_limite,
      dto.concluida,
      dto.ala_id,
      { internacao_id: dto.internacao_id, status_paciente: dto.status_paciente, data: dto.data ? dto.data.slice(0, 10) : undefined, paciente: dto.paciente, responsavel: dto.responsavel, prioridade: normalizarPrioridade(dto.prioridade) ?? "normal", tipo: dto.tipo }
    );
  }

  /** RF02: marca o cuidado como realizado. */
  concluir(agora: Date = new Date()): void {
    this.concluida = true;
    this.finalizadoEm = horaAtual(agora);
  }

  private limite(agora: Date): Date {
    const [hora, minuto] = this.horarioLimite.split(":").map(Number);
    const [ano, mes, dia] = this.data.split("-").map(Number);
    return new Date(ano, mes - 1, dia, hora, minuto, 0, 0);
  }

  /** RF03: true se o horário limite já passou e a tarefa não foi concluída. */
  estaAtrasada(agora: Date = new Date()): boolean {
    if (this.concluida || this.encerrada) return false;
    return agora.getTime() > this.limite(agora).getTime();
  }

  /** Quantos minutos passaram do horário limite (0 se não está atrasada). */
  minutosDeAtraso(agora: Date = new Date()): number {
    if (!this.estaAtrasada(agora)) return 0;
    return Math.floor((agora.getTime() - this.limite(agora).getTime()) / 60000);
  }

  status(agora: Date = new Date()): StatusTarefa {
    if (this.concluida) return "concluida";
    return this.estaAtrasada(agora) ? "atrasada" : "no-prazo";
  }
}

class EscalaPlantao {
  private tarefas: TarefaEnfermagem[] = [];

  definirTarefas(lista: TarefaEnfermagem[]): void {
    this.tarefas = lista;
  }

  adicionar(tarefa: TarefaEnfermagem): void {
    this.tarefas.push(tarefa);
  }

  /** Cópia da lista completa (usada pelas telas Visão Geral, Pacientes e Relatórios). */
  todas(de: string | null = null, ate: string | null = null): TarefaEnfermagem[] {
    return this.tarefas.filter((t) => (de === null || t.data >= de) && (ate === null || t.data <= ate));
  }

  buscar(id: number): TarefaEnfermagem | undefined {
    return this.tarefas.find((t) => t.id === id);
  }

  /** Conclui a tarefa pelo id. Retorna false se o id não existir. */
  concluir(id: number): boolean {
    const tarefa = this.buscar(id);
    if (!tarefa) return false;
    tarefa.concluir();
    return true;
  }

  /** RF04: filtra por ala e/ou por status. */
  listar(filtro: FiltroEscala, agora: Date = new Date()): TarefaEnfermagem[] {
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
      return !t.encerrada && alaOk && periodoOk && statusOk;
    });
  }

  /** Tarefas que entram nos indicadores (unidade + período, sem as fechadas no "✕"). */
  private escopo(e: EscopoEscala): TarefaEnfermagem[] {
    return this.todas(e.de, e.ate).filter(
      (t) => !t.encerrada && (e.alaId === null || t.alaId === e.alaId) && !(e.excluir?.has(t.id) ?? false)
    );
  }

  /** Percentual de conclusão (0 a 100) das tarefas do escopo. */
  percentualConclusao(e: EscopoEscala = { alaId: null, de: null, ate: null }): number {
    const lista = this.escopo(e);
    if (lista.length === 0) return 0;
    return Math.round((lista.filter((t) => t.concluida).length / lista.length) * 100);
  }

  /** Totais para os 4 cards de indicadores (Taxa, Críticos, Monitoramento, Concluídos). */
  resumo(agora: Date = new Date(), e: EscopoEscala = { alaId: null, de: null, ate: null }): ResumoPlantao {
    const lista = this.escopo(e);
    const concluidas = lista.filter((t) => t.concluida).length;
    const atrasadas = lista.filter((t) => t.estaAtrasada(agora)).length;
    return { total: lista.length, concluidas, atrasadas, noPrazo: lista.length - concluidas - atrasadas };
  }
}
