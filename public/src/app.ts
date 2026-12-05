// =====================================================================
// INTERFACE: manipulação do DOM + Fetch API (briefing, seção 4)
// Layout e textos seguem o Figma "Sem título" (WEB 01–06 e APP 01–06).
// =====================================================================

/** Endereço da API Express. Troque se o backend usar outra porta. */
const API_BASE = "http://localhost:3000";

/** Se a API não responder, a tela usa dados de exemplo (modo demonstração). */
let modoDemonstracao = false;

const escala = new EscalaPlantao();
let alas: Ala[] = [];
// Período padrão = Hoje (botões Hoje / 7 dias / 30 dias / Personalizado)
const filtroAtual: FiltroEscala = { alaId: null, status: "todos", de: dataHoje(), ate: dataHoje() };
type Periodo = "hoje" | "7" | "30" | "custom";
let periodoAtual: Periodo = "hoje";

/** Escopo dos indicadores: unidade + período, sem os cards fechados no "✕". */
function escopoAtual(): EscopoEscala {
  return { alaId: filtroAtual.alaId, de: filtroAtual.de, ate: filtroAtual.ate, excluir: ocultos };
}
const ocultos = new Set<number>(); // cards fechados no "✕" (só visual)
const abertos = new Set<number>(); // cards com "Detalhes" aberto

const ROTULO_STATUS: Record<StatusTarefa, string> = {
  atrasada: "▲ Crítico",
  "no-prazo": "✓ Estável",
  concluida: "✓ Concluído",
};
const ROTULO_TIPO: Record<TipoCuidado, string> = {
  medicacao: "Medicação",
  curativo: "Curativo",
  sinais: "Sinais Vitais",
};
const ROTULO_PRIORIDADE: Record<Prioridade, string> = {
  normal: "Normal",
  alta: "Alta",
  critica: "Crítica",
};
const ROTULO_STATUS_ASSISTENCIAL: Record<StatusTarefa, string> = {
  atrasada: "ATRASADO",
  "no-prazo": "PENDENTE",
  concluida: "CONCLUÍDO",
};
// Cor da onda ECG de cada card (valores do Figma)
const COR_ECG: Record<StatusTarefa, string> = {
  atrasada: "#e3a1a1",
  "no-prazo": "#9cc7de",
  concluida: "#9ed4c4",
};

// ---------- Utilitários ----------
function porId<T extends HTMLElement>(id: string): T {
  const elemento = document.getElementById(id);
  if (!elemento) throw new Error(`Elemento #${id} não encontrado no HTML`);
  return elemento as T;
}

function criar<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  classe?: string,
  texto?: string
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto; // textContent evita injeção de HTML
  return el;
}

/** Mini gráfico de batimentos do canto do card. */
function ecg(cor: string): SVGSVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "leito__ecg");
  svg.setAttribute("viewBox", "0 0 76 22");
  svg.setAttribute("aria-hidden", "true");
  const linha = document.createElementNS("http://www.w3.org/2000/svg", "path");
  linha.setAttribute("d", "M0 11h18l5-9 7 18 6-14 4 5h36");
  linha.setAttribute("stroke", cor);
  svg.append(linha);
  return svg;
}

function nomeDaAla(alaId: number): string {
  return alas.find((a) => a.id === alaId)?.nome ?? "Ala não informada";
}

function horaCurta(horario: string): string {
  return horario.slice(0, 5);
}

/** "HH:MM" se for hoje; "DD/MM HH:MM" se for outro dia. */
function rotuloHorario(t: TarefaEnfermagem): string {
  const hora = horaCurta(t.horarioLimite);
  if (t.data === dataHoje()) return hora;
  const [, mes, dia] = t.data.split("-");
  return `${dia}/${mes} ${hora}`;
}

function textoAtraso(minutos: number): string {
  if (minutos >= 1440) return `${Math.floor(minutos / 1440)}d ${Math.floor((minutos % 1440) / 60)}h`;
  if (minutos < 60) return `${minutos} min`;
  return `${Math.floor(minutos / 60)}h ${String(minutos % 60).padStart(2, "0")}min`;
}

async function api<T>(caminho: string, opcoes?: RequestInit): Promise<T> {
  const resposta = await fetch(API_BASE + caminho, {
    headers: { "Content-Type": "application/json" },
    ...opcoes,
  });
  if (!resposta.ok) {
    throw new Error(`Erro ${resposta.status} em ${caminho}`);
  }
  return (await resposta.json()) as T;
}

// ---------- Dados de demonstração (usados só se a API estiver fora do ar) ----------
function horaDeslocada(minutos: number): string {
  return horaAtual(new Date(Date.now() + minutos * 60000));
}

/**
 * Cenário padrão = WEB 01 do Figma (67%).
 * Abra o index.html com  ?cenario=atraso  para ver o cenário de alerta (WEB 02 / briefing, RF03).
 */
/** Cuidados de dias anteriores: só aparecem em 7 dias, 30 dias ou Personalizado. */
function historicoDemonstracao(resp: string): TarefaEnfermagem[] {
  return [
    new TarefaEnfermagem(4, "104", "Pós-operatório de Colecistectomia • Dipirona 1g EV", "09:00", true, 1,
      { data: somarDias(dataHoje(), -1), paciente: "Helena Duarte Rocha", responsavel: resp, tipo: "medicacao", finalizadoEm: "08:50" }),
    new TarefaEnfermagem(5, "205", "Pneumonia • Aferição de sinais vitais 6/6h", "22:00", false, 2,
      { data: somarDias(dataHoje(), -1), paciente: "Paulo Henrique Lima", responsavel: resp, prioridade: "alta", tipo: "sinais" }),
    new TarefaEnfermagem(6, "106", "Úlcera por pressão • Troca de curativo", "14:00", true, 1,
      { data: somarDias(dataHoje(), -4), paciente: "Beatriz Nogueira", responsavel: resp, tipo: "curativo", finalizadoEm: "13:40" }),
    new TarefaEnfermagem(7, "207", "Insuficiência Renal • Ondansetrona 8mg EV", "10:30", true, 2,
      { data: somarDias(dataHoje(), -15), paciente: "Jorge Martins", responsavel: resp, tipo: "medicacao", finalizadoEm: "10:20" }),
  ];
}

function carregarDemonstracao(): void {
  modoDemonstracao = true;
  alas = [
    { id: 1, nome: "UTI Adulto - Bloco A" },
    { id: 2, nome: "Clínica Médica - Bloco B" },
  ];
  const resp = "Enf. Ana Paula Ribeiro";
  const cenarioAtraso = new URLSearchParams(window.location.search).get("cenario") === "atraso";

  if (cenarioAtraso) {
    escala.definirTarefas([
      new TarefaEnfermagem(1, "101", "Administrar Vancomicina 1g EV (Bomba de Infusão)", horaDeslocada(-15), false, 1,
        { paciente: "Carlos Eduardo Mendes", responsavel: resp, prioridade: "critica", tipo: "medicacao" }),
      new TarefaEnfermagem(2, "102", "Monitorização hemodinâmica e aferição de sinais vitais", horaDeslocada(-25), false, 1,
        { paciente: "Roberto Almeida Prado", responsavel: resp, prioridade: "alta", tipo: "sinais" }),
      new TarefaEnfermagem(3, "103", "Curativo oclusivo", horaDeslocada(45), false, 2,
        { paciente: "Mariana Costa Silva", responsavel: resp, tipo: "curativo" }),
      ...historicoDemonstracao(resp),
    ]);
    return;
  }

  escala.definirTarefas([
    new TarefaEnfermagem(1, "101", "Pós-operatório de Cirurgia Cardíaca • Vancomicina 1g EV", horaDeslocada(-40), true, 1,
      { paciente: "Carlos Eduardo Mendes", responsavel: resp, tipo: "medicacao", finalizadoEm: horaDeslocada(-45) }),
    new TarefaEnfermagem(2, "102", "Insuficiência Respiratória • Monitorização hemodinâmica", horaDeslocada(20), false, 1,
      { paciente: "Roberto Almeida Prado", responsavel: resp, tipo: "sinais" }),
    new TarefaEnfermagem(3, "103", "Recuperação Pós-Anestésica • Curativo oclusivo checado", horaDeslocada(-90), true, 2,
      { paciente: "Mariana Costa Silva", responsavel: resp, tipo: "curativo", finalizadoEm: horaDeslocada(-95) }),
    ...historicoDemonstracao(resp),
  ]);
}

// ---------- Carregamento ----------
async function carregarDados(): Promise<void> {
  try {
    const novasAlas = await api<Ala[]>("/api/alas");
    const dtos = await api<TarefaDTO[]>("/api/tarefas");
    alas = novasAlas;
    escala.definirTarefas(dtos.map(TarefaEnfermagem.deDTO));
    modoDemonstracao = false;
  } catch {
    if (!modoDemonstracao) carregarDemonstracao(); // não reinicia os dados de exemplo a cada refresh
  }
  porId<HTMLElement>("aviso-demo").hidden = !modoDemonstracao;
  preencherSelectsDeAla();
  renderizar();
}

// ---------- Renderização ----------
function preencherSelectsDeAla(): void {
  const filtro = porId<HTMLSelectElement>("filtro-ala");
  const formulario = porId<HTMLSelectElement>("input-ala");
  const selecionada = filtroAtual.alaId === null ? "" : String(filtroAtual.alaId);

  filtro.replaceChildren(new Option("Todos os Setores", ""));
  formulario.replaceChildren(new Option("Selecione o setor", ""));
  for (const ala of alas) {
    filtro.append(new Option(ala.nome, String(ala.id)));
    formulario.append(new Option(ala.nome, String(ala.id)));
  }
  filtro.value = selecionada;
  mostrarUnidadeEscolhida();
}

/** Mostra no botão azul o nome da unidade escolhida. */
function mostrarUnidadeEscolhida(): void {
  const filtro = porId<HTMLSelectElement>("filtro-ala");
  porId("unidade-valor").textContent = filtro.selectedOptions[0]?.text ?? "Todos os Setores";
}

/** Escolhe a unidade / área (null = Todos os Setores) e atualiza cards e indicadores. */
function escolherAla(alaId: number | null): void {
  filtroAtual.alaId = alaId;
  porId<HTMLSelectElement>("filtro-ala").value = alaId === null ? "" : String(alaId);
  mostrarUnidadeEscolhida();
  renderizar();
}

function atualizarIndicadores(): void {
  const agora = new Date();
  // Os 4 indicadores seguem os cards: unidade escolhida, sem os cards fechados no "✕"
  const r = escala.resumo(agora, escopoAtual());
  const pct = escala.percentualConclusao(escopoAtual());

  const anel = porId<HTMLElement>("anel-progresso");
  anel.textContent = `${pct}%`;
  anel.style.setProperty("--pct", String(pct));
  porId("texto-rotinas").textContent = `🛏️ ${r.concluidas} de ${r.total} rotinas executadas`;
  porId("qtd-criticos").textContent = String(r.atrasadas);
  porId("qtd-estaveis").textContent = String(r.noPrazo);
  porId("qtd-concluidos").textContent = String(r.concluidas);

  // O sino mostra os atrasos de todas as unidades (no período escolhido)
  const totalAtrasos = escala.resumo(agora, { ...escopoAtual(), alaId: null }).atrasadas;
  const sino = porId<HTMLElement>("badge-alertas");
  sino.textContent = String(totalAtrasos);
  sino.classList.toggle("badge--zero", totalAtrasos === 0);

  porId("data-atualizacao").textContent =
    agora.toLocaleDateString("pt-BR") +
    " - " +
    agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function criarDetalhes(tarefa: TarefaEnfermagem, status: StatusTarefa): HTMLElement {
  const gaveta = criar("div", "leito__gaveta");
  gaveta.id = `detalhes-${tarefa.id}`;
  gaveta.append(
    criar("p", "gaveta__linha1", `Setor: ${nomeDaAla(tarefa.alaId)} | Categoria: ${ROTULO_TIPO[tarefa.tipo]}`),
    criar(
      "p", "gaveta__linha2",
      `Status Assistencial: ${ROTULO_STATUS_ASSISTENCIAL[status]} • ${modoDemonstracao ? "Dados de demonstração" : "Prontuário sincronizado"}`
    )
  );
  const extra: string[] = [`Horário limite: ${rotuloHorario(tarefa)}`, `Prioridade: ${ROTULO_PRIORIDADE[tarefa.prioridade]}`];
  if (tarefa.responsavel) extra.push(`Responsável: ${tarefa.responsavel}`);
  gaveta.append(criar("p", "gaveta__linha2", extra.join(" • ")));
  return gaveta;
}

function criarCard(tarefa: TarefaEnfermagem, agora: Date): HTMLElement {
  const status = tarefa.status(agora);
  const card = criar("article", `leito leito--${status}`);

  // Linha de tags: LEITO, status e ✕
  const topo = criar("div", "leito__tags");
  const tags = criar("div", "leito__tags-esq");
  tags.append(
    criar("span", `tag tag--${status}`, `LEITO ${tarefa.leito}`),
    criar("span", `status status--${status}`, ROTULO_STATUS[status])
  );
  const fechar = criar("button", "btn-fechar", "✕");
  fechar.type = "button";
  fechar.setAttribute("aria-label", `Ocultar leito ${tarefa.leito}`);
  fechar.addEventListener("click", () => {
    ocultos.add(tarefa.id);
    renderizar();
  });
  topo.append(tags, fechar);

  // Paciente + onda ECG
  const paciente = criar("div", "leito__paciente");
  const info = criar("div");
  info.append(
    criar("h3", tarefa.paciente ? "" : "sem-nome", tarefa.paciente || "Paciente não informado"),
    criar("p", "leito__local", `${nomeDaAla(tarefa.alaId)} • ${ROTULO_TIPO[tarefa.tipo]}`)
  );
  paciente.append(info, ecg(COR_ECG[status]));

  // Diagnóstico / Conduta
  const conduta = criar("p", "leito__conduta");
  conduta.append(criar("strong", undefined, "🩺 Diagnóstico / Conduta: "), document.createTextNode(tarefa.descricao));

  // Rodapé: horário + ações
  const rodape = criar("div", "leito__rodape");
  const hora = rotuloHorario(tarefa);
  let textoHora = `🕒 Previsto para ${hora}`;
  if (status === "atrasada") textoHora = `🕒 Atrasado há ${textoAtraso(tarefa.minutosDeAtraso(agora))}`;
  if (status === "concluida") textoHora = tarefa.finalizadoEm ? `🕒 Finalizado às ${tarefa.finalizadoEm}` : `🕒 Finalizado (prazo ${hora})`;
  const acoes = criar("div", "leito__acoes");

  if (tarefa.concluida) {
    const feito = criar("button", "btn-checado", "✓ Checado");
    feito.type = "button";
    feito.disabled = true;
    acoes.append(feito);
  } else {
    const checar = criar("button", "btn-checar", "Checar");
    checar.type = "button";
    checar.setAttribute("aria-label", `Marcar como concluído: leito ${tarefa.leito}`);
    checar.addEventListener("click", () => concluirTarefa(tarefa.id));
    acoes.append(checar);
  }

  const aberto = abertos.has(tarefa.id);
  const detalhes = criar("button", "btn-detalhes", aberto ? "Detalhes ⌃" : "Detalhes ⌄");
  detalhes.type = "button";
  detalhes.setAttribute("aria-expanded", String(aberto));
  detalhes.setAttribute("aria-controls", `detalhes-${tarefa.id}`);
  detalhes.addEventListener("click", () => {
    if (abertos.has(tarefa.id)) abertos.delete(tarefa.id);
    else abertos.add(tarefa.id);
    renderizar();
  });
  acoes.append(detalhes);
  rodape.append(criar("span", `prazo prazo--${status}`, textoHora), acoes);

  card.append(topo, paciente, conduta, rodape);
  if (aberto) card.append(criarDetalhes(tarefa, status));
  return card;
}

/** WEB 04 / APP 04: estado vazio. */
function atualizarEstadoVazio(): void {
  const nomeAla = filtroAtual.alaId === null ? "" : nomeDaAla(filtroAtual.alaId).split(" - ")[0];
  let detalhe = "Ajuste a unidade ou o status para visualizar outros leitos.";
  if (filtroAtual.status === "atrasada") {
    detalhe = nomeAla
      ? `Todos os cuidados da ${nomeAla} estão em dia sem alertas de atraso.`
      : "Todos os cuidados estão em dia sem alertas de atraso.";
  }
  porId("vazio-detalhe").textContent = detalhe;
}

function renderizar(): void {
  const agora = new Date();
  const lista = porId<HTMLElement>("lista-leitos");
  const tarefas = escala.listar(filtroAtual, agora).filter((t) => !ocultos.has(t.id));

  lista.replaceChildren(...tarefas.map((t) => criarCard(t, agora)));
  lista.hidden = tarefas.length === 0;
  porId("sem-resultados").hidden = tarefas.length > 0;
  if (tarefas.length === 0) atualizarEstadoVazio();
  atualizarIndicadores();
  renderizarVisaoGeral(agora);
  renderizarPacientes(agora);
  renderizarRelatorios(agora);
}

// ---------- RF02: marcar como concluída (WEB 06) ----------
async function concluirTarefa(id: number): Promise<void> {
  try {
    if (!modoDemonstracao) {
      await api(`/api/tarefas/${id}/concluir`, { method: "PATCH" });
    }
    escala.concluir(id); // usa TarefaEnfermagem.concluir()
    renderizar(); // recalcula o percentual sem recarregar a página
  } catch {
    mostrarMensagemGlobal("Não foi possível concluir a tarefa. Tente novamente.");
  }
}

function mostrarMensagemGlobal(texto: string): void {
  const aviso = porId<HTMLElement>("mensagem-global");
  aviso.textContent = texto;
  aviso.hidden = false;
  window.setTimeout(() => (aviso.hidden = true), 5000);
}

// ---------- Filtros (RF04) ----------
function configurarFiltros(): void {
  porId<HTMLSelectElement>("filtro-ala").addEventListener("change", (e) => {
    const valor = (e.target as HTMLSelectElement).value;
    escolherAla(valor === "" ? null : Number(valor));
  });

  const pills = document.querySelectorAll<HTMLButtonElement>(".pill");
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => {
        p.classList.remove("pill--ativa");
        p.setAttribute("aria-pressed", "false");
      });
      pill.classList.add("pill--ativa");
      pill.setAttribute("aria-pressed", "true");
      filtroAtual.status = pill.dataset.filtro as FiltroStatus;
      renderizar();
    });
  });

  // Botões de período: Hoje / 7 dias / 30 dias / Personalizado
  document.querySelectorAll<HTMLButtonElement>(".periodo__btn").forEach((botao) => {
    botao.addEventListener("click", () => definirPeriodo(botao.dataset.periodo as Periodo));
  });
  porId<HTMLInputElement>("periodo-de").addEventListener("change", aplicarPeriodoPersonalizado);
  porId<HTMLInputElement>("periodo-ate").addEventListener("change", aplicarPeriodoPersonalizado);
}

/** Muda o período dos cards e dos indicadores. */
function definirPeriodo(periodo: Periodo): void {
  periodoAtual = periodo;
  const hoje = dataHoje();
  if (periodo === "hoje") { filtroAtual.de = hoje; filtroAtual.ate = hoje; }
  if (periodo === "7") { filtroAtual.de = somarDias(hoje, -6); filtroAtual.ate = hoje; }
  if (periodo === "30") { filtroAtual.de = somarDias(hoje, -29); filtroAtual.ate = hoje; }

  document.querySelectorAll<HTMLButtonElement>(".periodo__btn").forEach((b) => {
    const ativo = b.dataset.periodo === periodo;
    b.classList.toggle("periodo__btn--ativo", ativo);
    b.setAttribute("aria-pressed", String(ativo));
  });

  const painel = porId<HTMLElement>("periodo-personalizado");
  painel.hidden = periodo !== "custom";
  if (periodo === "custom") {
    const de = porId<HTMLInputElement>("periodo-de");
    const ate = porId<HTMLInputElement>("periodo-ate");
    if (!de.value) de.value = somarDias(hoje, -6);
    if (!ate.value) ate.value = hoje;
    aplicarPeriodoPersonalizado();
    return;
  }
  renderizar();
}

function aplicarPeriodoPersonalizado(): void {
  const de = porId<HTMLInputElement>("periodo-de").value;
  const ate = porId<HTMLInputElement>("periodo-ate").value;
  const msg = porId<HTMLElement>("periodo-msg");
  if (de && ate && de > ate) {
    msg.textContent = "A data inicial não pode ser depois da data final.";
    return;
  }
  msg.textContent = "";
  filtroAtual.de = de || null;
  filtroAtual.ate = ate || null;
  renderizar();
}

// ---------- RF01: modal <dialog> "Novo Registro de Leito" (WEB 05 / APP 05) ----------
function configurarFormulario(): void {
  const dialogo = porId<HTMLDialogElement>("dialogo-novo");
  const formulario = porId<HTMLFormElement>("form-tarefa");
  const erro = porId<HTMLElement>("erro-form");

  const abrir = (): void => {
    erro.textContent = "";
    const data = porId<HTMLInputElement>("input-data");
    if (!data.value) data.value = dataHoje();
    dialogo.showModal();
  };
  porId("btn-novo").addEventListener("click", abrir);
  porId("btn-cancelar").addEventListener("click", () => dialogo.close());
  porId("btn-fechar-modal").addEventListener("click", () => dialogo.close());

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const dados = new FormData(formulario);
    const leito = String(dados.get("leito") ?? "").trim();
    const paciente = String(dados.get("paciente") ?? "").trim();
    const descricao = String(dados.get("descricao") ?? "").trim();
    const horario = String(dados.get("horario_limite") ?? "");
    const data = String(dados.get("data") ?? "") || dataHoje();
    const alaId = Number(dados.get("ala_id"));
    const responsavel = String(dados.get("responsavel") ?? "").trim();
    const prioridade = String(dados.get("prioridade") ?? "normal") as Prioridade;
    const tipo = String(dados.get("tipo") ?? "medicacao") as TipoCuidado;

    // Campos obrigatórios antes do envio ao POST /api/tarefas
    if (!leito || !descricao || !horario || !alaId || !responsavel) {
      erro.textContent = "Preencha leito, setor, horário, diagnóstico/conduta e responsável.";
      return;
    }

    try {
      let nova: TarefaEnfermagem;
      const extras: ExtrasTarefa = { data, paciente, responsavel, prioridade, tipo };
      if (modoDemonstracao) {
        nova = new TarefaEnfermagem(Date.now(), leito, descricao, horario, false, alaId, extras);
      } else {
        const criada = await api<TarefaDTO>("/api/tarefas", {
          method: "POST",
          body: JSON.stringify({
            leito, descricao, horario_limite: horario, data, ala_id: alaId, concluida: false,
            paciente, responsavel, prioridade, tipo,
          }),
        });
        nova = TarefaEnfermagem.deDTO({ ...criada, ...extras });
      }
      escala.adicionar(nova);
      formulario.reset();
      dialogo.close();
      // Se a data do novo registro estiver fora do período em tela, mostra o período certo
      if (data < (filtroAtual.de ?? data) || data > (filtroAtual.ate ?? data)) definirPeriodo("hoje");
      renderizar();
    } catch {
      erro.textContent = "Não foi possível salvar. Verifique a conexão com a API.";
    }
  });
}

// =====================================================================
// MENU LATERAL: cada botão abre uma tela (sem recarregar a página)
// =====================================================================
type Tela = "painel" | "visao-geral" | "pacientes" | "relatorios" | "configuracoes";
const TELAS: Tela[] = ["painel", "visao-geral", "pacientes", "relatorios", "configuracoes"];

function telaDaUrl(): Tela {
  const nome = window.location.hash.replace("#", "");
  return (TELAS as string[]).includes(nome) ? (nome as Tela) : "painel";
}

function mostrarTela(): void {
  const atual = telaDaUrl();
  for (const tela of TELAS) {
    porId(`tela-${tela}`).hidden = tela !== atual;
  }
  document.querySelectorAll<HTMLAnchorElement>("[data-tela]").forEach((link) => {
    const ativo = link.dataset.tela === atual;
    link.classList.toggle("ativo", ativo);
    if (ativo) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  window.scrollTo(0, 0);
}

function percentual(parte: number, total: number): number {
  return total === 0 ? 0 : Math.round((parte / total) * 100);
}

function barra(pct: number, verde = false): HTMLElement {
  const fora = criar("div", "barra");
  fora.setAttribute("role", "progressbar");
  fora.setAttribute("aria-valuemin", "0");
  fora.setAttribute("aria-valuemax", "100");
  fora.setAttribute("aria-valuenow", String(pct));
  const dentro = criar("div", verde ? "barra__cheia barra__cheia--verde" : "barra__cheia");
  dentro.style.width = `${pct}%`;
  fora.append(dentro);
  return fora;
}

function celula(texto: string): HTMLTableCellElement {
  return criar("td", undefined, texto);
}

// ---------- Tela: Visão Geral (uma ficha por unidade / área) ----------
function renderizarVisaoGeral(agora: Date): void {
  const lista = porId<HTMLElement>("lista-visao");
  const fichas = alas.map((ala) => {
    const tarefas = escala.todas(filtroAtual.de, filtroAtual.ate).filter((t) => t.alaId === ala.id);
    const concluidas = tarefas.filter((t) => t.concluida).length;
    const atrasadas = tarefas.filter((t) => t.estaAtrasada(agora)).length;
    const pct = percentual(concluidas, tarefas.length);

    const ficha = criar("article", "unidade-card");
    const numeros = criar("div", "unidade-card__numeros");
    for (const [rotulo, valor, classe] of [
      ["Cuidados", tarefas.length, ""],
      ["Concluídos", concluidas, ""],
      ["Em atraso", atrasadas, atrasadas > 0 ? "vermelho" : ""],
    ] as Array<[string, number, string]>) {
      const bloco = criar("div", classe);
      bloco.append(criar("strong", undefined, String(valor)), document.createTextNode(rotulo));
      numeros.append(bloco);
    }
    const ver = criar("button", "btn-ver", "Ver leitos no painel");
    ver.type = "button";
    ver.addEventListener("click", () => {
      window.location.hash = "#painel";
      escolherAla(ala.id);
    });
    ficha.append(criar("h3", undefined, ala.nome), numeros, barra(pct, pct === 100), criar("small", undefined, `${pct}% concluído`), ver);
    return ficha;
  });
  lista.replaceChildren(...fichas);
  porId("visao-vazia").hidden = fichas.length > 0;
}

// ---------- Tela: Pacientes (tabela com busca) ----------
function renderizarPacientes(agora: Date): void {
  const termo = porId<HTMLInputElement>("busca-paciente").value.trim().toLowerCase();
  const linhas = escala
    .todas()
    .filter((t) => !termo || t.leito.toLowerCase().includes(termo) || t.paciente.toLowerCase().includes(termo))
    .map((t) => {
      const status = t.status(agora);
      const tr = criar("tr");
      const situacao = criar("td");
      situacao.append(criar("span", `status status--${status}`, ROTULO_STATUS[status]));
      tr.append(
        celula(`LEITO ${t.leito}`),
        celula(t.paciente || "Paciente não informado"),
        celula(nomeDaAla(t.alaId)),
        celula(ROTULO_TIPO[t.tipo]),
        celula(rotuloHorario(t)),
        situacao
      );
      return tr;
    });
  porId("tabela-pacientes").replaceChildren(...linhas);
  porId("pacientes-vazio").hidden = linhas.length > 0;
}

// ---------- Tela: Relatórios ----------
function renderizarRelatorios(agora: Date): void {
  const periodoGeral: EscopoEscala = { alaId: null, de: filtroAtual.de, ate: filtroAtual.ate };
  const r = escala.resumo(agora, periodoGeral);
  const resumo = porId<HTMLElement>("relatorio-resumo");
  resumo.replaceChildren(
    ...([
      ["Total de cuidados", String(r.total), ""],
      ["Taxa de conclusão", `${escala.percentualConclusao(periodoGeral)}%`, ""],
      ["Concluídos", String(r.concluidas), ""],
      ["Em atraso", String(r.atrasadas), r.atrasadas > 0 ? "resumo-item--critico" : ""],
    ] as Array<[string, string, string]>).map(([rotulo, valor, classe]) => {
      const item = criar("div", `resumo-item ${classe}`.trim());
      item.append(criar("strong", undefined, valor), document.createTextNode(rotulo));
      return item;
    })
  );

  const categorias = porId<HTMLElement>("relatorio-categorias");
  categorias.replaceChildren(
    ...(Object.keys(ROTULO_TIPO) as TipoCuidado[]).map((tipo) => {
      const tarefas = escala.todas(filtroAtual.de, filtroAtual.ate).filter((t) => t.tipo === tipo);
      const concluidas = tarefas.filter((t) => t.concluida).length;
      const pct = percentual(concluidas, tarefas.length);
      const linha = criar("div", "linha-barra");
      linha.append(criar("span", undefined, ROTULO_TIPO[tipo]), barra(pct, pct === 100), criar("span", undefined, `${concluidas} de ${tarefas.length}`));
      return linha;
    })
  );

  const atrasadas = escala.todas(filtroAtual.de, filtroAtual.ate).filter((t) => t.estaAtrasada(agora));
  porId("tabela-atrasos").replaceChildren(
    ...atrasadas.map((t) => {
      const tr = criar("tr");
      tr.append(
        celula(`LEITO ${t.leito}`),
        celula(t.paciente || "Paciente não informado"),
        celula(t.descricao),
        celula(textoAtraso(t.minutosDeAtraso(agora))),
        celula(t.responsavel || "Não informado")
      );
      return tr;
    })
  );
  porId("atrasos-vazio").hidden = atrasadas.length > 0;
}

// ---------- Tela: Configurações (guardadas neste navegador) ----------
let timerRefresh: number | undefined;

function agendarAtualizacao(): void {
  window.clearInterval(timerRefresh);
  if (!porId<HTMLInputElement>("config-auto").checked) return;
  const segundos = Number(porId<HTMLSelectElement>("config-intervalo").value) || 30;
  timerRefresh = window.setInterval(() => {
    if (modoDemonstracao) renderizar();
    else void carregarDados();
  }, segundos * 1000);
}

function configurarConfiguracoes(): void {
  const auto = porId<HTMLInputElement>("config-auto");
  const intervalo = porId<HTMLSelectElement>("config-intervalo");
  const msg = porId<HTMLElement>("config-msg");
  porId<HTMLInputElement>("config-api").value = API_BASE;

  try {
    const salvo = window.localStorage.getItem("pontovital-config");
    if (salvo) {
      const cfg = JSON.parse(salvo) as { auto: boolean; intervalo: string };
      auto.checked = cfg.auto;
      intervalo.value = cfg.intervalo;
    }
  } catch {
    /* sem localStorage: usa o padrão */
  }

  const aplicar = (): void => {
    try {
      window.localStorage.setItem("pontovital-config", JSON.stringify({ auto: auto.checked, intervalo: intervalo.value }));
    } catch {
      /* ignora */
    }
    agendarAtualizacao();
    msg.textContent = auto.checked ? `Atualização automática a cada ${intervalo.value} segundos.` : "Atualização automática desligada.";
  };
  auto.addEventListener("change", aplicar);
  intervalo.addEventListener("change", aplicar);
  porId<HTMLFormElement>("form-config").addEventListener("submit", (e) => e.preventDefault());
  porId("btn-imprimir").addEventListener("click", () => window.print());
  porId<HTMLInputElement>("busca-paciente").addEventListener("input", () => renderizarPacientes(new Date()));
}

function renderizarListaAlertas(agora = new Date()): void {
  const lista = porId("lista-alertas");
  const vazio = porId("alertas-vazio");
  const atrasadas = escala
    .todas(filtroAtual.de, filtroAtual.ate)
    .filter((t) => !ocultos.has(t.id) && t.estaAtrasada(agora));

  lista.replaceChildren(
    ...atrasadas.map((t) => {
      const li = criar("li", "alertas-popover__item");
      const titulo = criar("strong", undefined, `Leito ${t.leito} • ${t.paciente || "Paciente não informado"}`);
      const desc = criar("span", undefined, `${t.descricao} (${textoAtraso(t.minutosDeAtraso(agora))} de atraso)`);
      li.append(titulo, desc);
      return li;
    })
  );

  vazio.hidden = atrasadas.length > 0;
}

function configurarAlertas(): void {
  const botao = porId("btn-alertas");
  const popover = porId("popover-alertas");
  const fechar = porId("btn-fechar-alertas");

  const alternar = (forcarEstado?: boolean): void => {
    const proximoAberto = typeof forcarEstado === "boolean" ? forcarEstado : popover.hidden;
    popover.hidden = !proximoAberto;
    botao.setAttribute("aria-expanded", String(proximoAberto));
    if (proximoAberto) {
      renderizarListaAlertas(new Date());
    }
  };

  botao.addEventListener("click", (e) => {
    e.stopPropagation();
    alternar();
  });

  fechar.addEventListener("click", () => alternar(false));

  document.addEventListener("click", (e) => {
    const alvo = e.target as Node | null;
    if (!popover.hidden && alvo && !popover.contains(alvo) && !botao.contains(alvo)) {
      alternar(false);
    }
  });
}

// ---------- Início ----------
configurarFiltros();
configurarFormulario();
configurarConfiguracoes();
configurarAlertas();
window.addEventListener("hashchange", mostrarTela);
mostrarTela();
void carregarDados();
// Auto-refresh (padrão 30 s; muda em Configurações): busca a API e reavalia os atrasos
agendarAtualizacao();
