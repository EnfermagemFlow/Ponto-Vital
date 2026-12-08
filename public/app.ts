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

/** Escopo dos indicadores: unidade + período (ocultar um card no "✕" é apenas visual e não altera os KPIs do plantão). */
function escopoAtual(): EscopoEscala {
  return { alaId: filtroAtual.alaId, de: filtroAtual.de, ate: filtroAtual.ate };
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
const CHAVE_EXTRAS_TAREFAS = "pontovital-extras-tarefas-v1";

function lerExtrasPersistidos(): Record<string, ExtrasTarefa> {
  try {
    const bruto = window.localStorage.getItem(CHAVE_EXTRAS_TAREFAS);
    return bruto ? (JSON.parse(bruto) as Record<string, ExtrasTarefa>) : {};
  } catch {
    return {};
  }
}

function salvarExtraPersistido(id: number, extras: ExtrasTarefa): void {
  try {
    const mapa = lerExtrasPersistidos();
    mapa[String(id)] = extras;
    window.localStorage.setItem(CHAVE_EXTRAS_TAREFAS, JSON.stringify(mapa));
  } catch {
    /* sem localStorage */
  }
}

async function carregarDados(): Promise<void> {
  try {
    const novasAlas = await api<Ala[]>("/api/alas");
    const dtos = await api<TarefaDTO[]>("/api/tarefas");
    const cacheExtras = lerExtrasPersistidos();
    alas = novasAlas;
    escala.definirTarefas(
      dtos.map((dto) => {
        const salvo = cacheExtras[String(dto.id)] ?? {};
        return TarefaEnfermagem.deDTO({
          ...salvo,
          ...dto,
          prioridade: dto.prioridade ?? salvo.prioridade,
          paciente: dto.paciente ?? salvo.paciente,
          responsavel: dto.responsavel ?? salvo.responsavel,
          tipo: dto.tipo ?? salvo.tipo,
          data: dto.data ?? salvo.data,
        });
      })
    );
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
    const horario = String(dados.get("horario_limite") ?? "").trim();
    const data = String(dados.get("data") ?? "").trim() || dataHoje();
    const alaTexto = String(dados.get("ala_id") ?? "").trim();
    const alaId = alaTexto ? Number(alaTexto) : NaN;
    const responsavel = String(dados.get("responsavel") ?? "").trim();
    const prioridadeNormalizada = normalizarPrioridade(dados.get("prioridade"));
    const tipoBruto = String(dados.get("tipo") ?? "medicacao").trim();
    const tipo: TipoCuidado =
      tipoBruto === "sinais" || tipoBruto === "curativo" || tipoBruto === "medicacao"
        ? tipoBruto
        : "medicacao";

    // Validação estrita dos campos obrigatórios e da prioridade antes do POST /api/tarefas
    const horarioValido = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(horario);
    const alaValida = Number.isInteger(alaId) && alaId > 0;
    if (!leito || !descricao || !horarioValido || !alaValida || !responsavel || !prioridadeNormalizada) {
      erro.textContent = !prioridadeNormalizada
        ? "Selecione uma prioridade válida (Normal, Alta ou Crítica)."
        : "Preencha leito, setor válido, horário (HH:MM), diagnóstico/conduta, prioridade e responsável.";
      return;
    }

    const prioridade: Prioridade = prioridadeNormalizada;

    try {
      let nova: TarefaEnfermagem;
      const extras: ExtrasTarefa = { data, paciente, responsavel, prioridade, tipo };
      if (modoDemonstracao) {
        nova = new TarefaEnfermagem(Date.now(), leito, descricao, horario.slice(0, 5), false, alaId, extras);
      } else {
        const criada = await api<TarefaDTO>("/api/tarefas", {
          method: "POST",
          body: JSON.stringify({
            leito,
            descricao,
            horario_limite: horario.slice(0, 5),
            concluida: false,
            ala_id: alaId,
            data,
            paciente,
            responsavel,
            prioridade,
            tipo,
          }),
        });
        const idCriado = Number(criada?.id) || Date.now();
        salvarExtraPersistido(idCriado, extras);
        nova = TarefaEnfermagem.deDTO({
          id: idCriado,
          leito: criada?.leito ?? leito,
          descricao: criada?.descricao ?? descricao,
          horario_limite: criada?.horario_limite ?? horario.slice(0, 5),
          concluida: Boolean(criada?.concluida ?? false),
          ala_id: Number(criada?.ala_id ?? alaId),
          ...extras,
          ...(criada?.prioridade ? { prioridade: normalizarPrioridade(criada.prioridade) ?? prioridade } : {}),
        });
      }
      escala.adicionar(nova);
      formulario.reset();
      if (sessaoAtiva) {
        porId<HTMLInputElement>("input-responsavel").value = `${sessaoAtiva.nome} • ${sessaoAtiva.coren}`;
      }
      dialogo.close();
      // Se a data do novo registro estiver fora do período em tela, mostra o período certo
      if (data < (filtroAtual.de ?? data) || data > (filtroAtual.ate ?? data)) definirPeriodo("hoje");
      renderizar();
    } catch {
      erro.textContent = "Não foi possível salvar no banco de dados. Verifique a conexão com a API.";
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
    .filter((t) => t.estaAtrasada(agora));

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
    const popPerfil = document.getElementById("popover-perfil");
    const btnPerfil = document.getElementById("btn-perfil");
    if (popPerfil && !popPerfil.hidden) {
      popPerfil.hidden = true;
      btnPerfil?.setAttribute("aria-expanded", "false");
    }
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


// =====================================================================
// SEGURANÇA, LOGIN DE RESPONSÁVEIS E MENU DE PERFIL ("VB")
// =====================================================================
interface ResponsavelSistema {
  usuario: string;
  senha: string;
  nome: string;
  coren: string;
  sigla: string;
  turno: string;
}

const CHAVE_RESPONSAVEIS = "pontovital-responsaveis-v1";
const CHAVE_SESSAO = "pontovital-sessao-ativa";

const RESPONSAVEIS_PADRAO: ResponsavelSistema[] = [
  {
    usuario: "vb",
    senha: "1234",
    nome: "Enf. Victor Barros",
    coren: "COREN 398.412",
    sigla: "VB",
    turno: "Plantão Diurno (07:00 - 19:00)",
  },
  {
    usuario: "ana",
    senha: "1234",
    nome: "Enf. Ana Paula Ribeiro",
    coren: "COREN 412.890",
    sigla: "AP",
    turno: "Plantão Diurno (07:00 - 19:00)",
  },
  {
    usuario: "mariana",
    senha: "1234",
    nome: "Téc. Enf. Mariana Souza",
    coren: "COREN 625.104",
    sigla: "MS",
    turno: "Plantão Noturno (19:00 - 07:00)",
  },
];

let sessaoAtiva: ResponsavelSistema | null = null;

/** Remove acentos, prefixos de cargo (Enf., Téc. Enf., Dr.) e espaços extras para busca inteligente. */
function normalizarTextoBusca(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/^(enf\.?|enfermeir[oa]\s+|tec\.?\s*enf\.?|tecnic[oa]\s+de\s+enfermagem\s+|dr\.?|dra\.?)/i, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function apenasDigitos(valor: string): string {
  return valor.replace(/\D+/g, "");
}

function nomeSemCargo(nome: string): string {
  return nome.replace(/^(Enf\.|Enfermeir[oa]|Téc\.\s*Enf\.|Tec\.\s*Enf\.|Dr\.|Dra\.)\s*/i, "").trim();
}

/**
 * Localiza o responsável pelo login exato, iniciais, número de COREN,
 * nome completo (com ou sem "Enf." e sem acentos) ou primeiro/último nome.
 */
function buscarResponsavelPorEntrada(entrada: string, lista: ResponsavelSistema[]): ResponsavelSistema | undefined {
  const bruto = entrada.trim();
  if (!bruto) return undefined;

  const brutoLower = bruto.toLowerCase();
  const norm = normalizarTextoBusca(bruto);
  const digitos = apenasDigitos(bruto);

  // 1. Correspondência exata prioritária (usuário, sigla, nome completo com/sem cargo ou COREN)
  const exato = lista.find((r) => {
    const rNormNome = normalizarTextoBusca(r.nome);
    const rNormUser = normalizarTextoBusca(r.usuario);
    const rDigitos = apenasDigitos(r.coren);
    return (
      r.usuario.toLowerCase() === brutoLower ||
      r.sigla.toLowerCase() === brutoLower ||
      r.nome.toLowerCase() === brutoLower ||
      nomeSemCargo(r.nome).toLowerCase() === brutoLower ||
      (norm.length > 0 && (rNormNome === norm || rNormUser === norm)) ||
      (digitos.length >= 3 && rDigitos === digitos)
    );
  });
  if (exato) return exato;

  // 2. Correspondência por palavras do nome (ex.: "Victor", "Ana Paula", "Mariana", "Barros")
  if (norm.length >= 2) {
    const tokensBusca = norm.split(" ");
    const porTokens = lista.find((r) => {
      const rNormNome = normalizarTextoBusca(r.nome);
      const palavrasNome = rNormNome.split(" ");
      return tokensBusca.every((tk) => palavrasNome.some((p) => p.startsWith(tk)));
    });
    if (porTokens) return porTokens;

    // 3. Substring flexível no nome ou usuário
    const parcial = lista.find((r) => {
      const rNormNome = normalizarTextoBusca(r.nome);
      return rNormNome.includes(norm) || r.usuario.toLowerCase().includes(norm);
    });
    if (parcial) return parcial;
  }

  // 4. Trecho numérico do COREN
  if (digitos.length >= 3) {
    return lista.find((r) => apenasDigitos(r.coren).includes(digitos));
  }

  return undefined;
}

function gerarUsuarioAutomatico(nome: string, listaExistente: ResponsavelSistema[]): string {
  const baseLimpa = normalizarTextoBusca(nome).split(" ")[0] || "responsavel";
  let candidato = baseLimpa;
  let sufixo = 2;
  while (listaExistente.some((r) => r.usuario.toLowerCase() === candidato)) {
    candidato = `${baseLimpa}${sufixo}`;
    sufixo++;
  }
  return candidato;
}

function gerarSigla(nome: string, sugerida = ""): string {
  const limpa = sugerida.trim().toUpperCase();
  if (limpa.length >= 2) return limpa.slice(0, 3);
  const semCargo = nomeSemCargo(nome);
  const ignorar = new Set(["de", "da", "do", "dos", "das", "e"]);
  const partes = semCargo
    .split(/\s+/)
    .filter((p) => p.length > 0 && !ignorar.has(p.toLowerCase()));
  if (partes.length === 0) return "PV";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

function formatarCoren(valor: string): string {
  const limpo = valor.trim();
  if (!limpo) return "COREN Não informado";
  return /^coren\b/i.test(limpo) ? limpo : `COREN ${limpo}`;
}

function carregarResponsaveis(): ResponsavelSistema[] {
  try {
    const salvo = window.localStorage.getItem(CHAVE_RESPONSAVEIS);
    if (salvo) {
      const lista = JSON.parse(salvo) as ResponsavelSistema[];
      if (Array.isArray(lista) && lista.length > 0) return lista;
    }
  } catch {
    /* fallback para lista padrão */
  }
  return [...RESPONSAVEIS_PADRAO];
}

function salvarResponsaveis(lista: ResponsavelSistema[]): void {
  try {
    window.localStorage.setItem(CHAVE_RESPONSAVEIS, JSON.stringify(lista));
  } catch {
    /* sem localStorage disponível */
  }
}

function sincronizarResponsavelNaInterface(resp: ResponsavelSistema): void {
  sessaoAtiva = resp;
  const linhaProfissional = `${resp.nome} • ${resp.coren}`;
  const linhaCompleta = `${resp.turno} • ${linhaProfissional}`;

  porId("avatar-sigla").textContent = resp.sigla;
  porId("btn-perfil").setAttribute("aria-label", `Menu de ${resp.nome} (${resp.sigla})`);
  porId("perfil-avatar").textContent = resp.sigla;
  porId("perfil-nome").textContent = resp.nome;
  porId("perfil-coren").textContent = resp.coren;
  porId<HTMLSelectElement>("perfil-select-turno").value = resp.turno;

  porId("plantao-turno-web").textContent = resp.turno;
  porId("plantao-resp-web").textContent = linhaProfissional;
  porId("plantao-turno-mob").textContent = resp.turno;
  porId("plantao-resp-mob").textContent = linhaProfissional;

  porId<HTMLInputElement>("config-plantao").value = linhaCompleta;
  const inputResp = porId<HTMLInputElement>("input-responsavel");
  inputResp.defaultValue = linhaProfissional;
  inputResp.value = linhaProfissional;
}

function fecharPopoversTopo(): void {
  const popAlertas = porId("popover-alertas");
  const btnAlertas = porId("btn-alertas");
  const popPerfil = porId("popover-perfil");
  const btnPerfil = porId("btn-perfil");

  popAlertas.hidden = true;
  btnAlertas.setAttribute("aria-expanded", "false");
  popPerfil.hidden = true;
  btnPerfil.setAttribute("aria-expanded", "false");
}

function atualizarFeedbackIdentificacao(): void {
  const inputUsuario = porId<HTMLInputElement>("login-usuario");
  const btnLimpar = porId("btn-limpar-usuario");
  const avisoId = porId("login-identificado");
  const valor = inputUsuario.value.trim();

  btnLimpar.hidden = valor.length === 0;

  const lista = carregarResponsaveis();
  const achado = buscarResponsavelPorEntrada(valor, lista);

  document.querySelectorAll<HTMLElement>(".login-chip").forEach((chip) => {
    chip.classList.toggle("login-chip--ativo", Boolean(achado && chip.dataset.usuario === achado.usuario));
  });

  if (!valor) {
    avisoId.textContent = "";
    avisoId.classList.remove("login-identificado--aviso");
    return;
  }

  if (achado) {
    avisoId.textContent = `✓ Perfil reconhecido: ${achado.nome} (${achado.coren})`;
    avisoId.classList.remove("login-identificado--aviso");
  } else {
    avisoId.textContent = "Nenhum perfil encontrado com esse nome — você pode cadastrá-lo na aba ao lado.";
    avisoId.classList.add("login-identificado--aviso");
  }
}

function preencherSugestoesDatalist(): void {
  const datalist = porId("sugestoes-responsaveis");
  const lista = carregarResponsaveis();
  datalist.replaceChildren(
    ...lista.map((r) => {
      const opt = document.createElement("option");
      opt.value = nomeSemCargo(r.nome);
      opt.label = `${r.nome} • ${r.coren} (usuário: ${r.usuario})`;
      return opt;
    })
  );
}

function listaDifereDoPadrao(lista: ResponsavelSistema[]): boolean {
  if (lista.length !== RESPONSAVEIS_PADRAO.length) return true;
  const usuariosPadrao = RESPONSAVEIS_PADRAO.map((p) => `${p.usuario}:${p.senha}`).join("|");
  const usuariosAtuais = lista.map((p) => `${p.usuario}:${p.senha}`).join("|");
  return usuariosPadrao !== usuariosAtuais;
}

function removerResponsavelHabilitado(alvo: ResponsavelSistema): void {
  const lista = carregarResponsaveis();
  const erro = porId("login-erro");
  porId("btn-redefinir-senha").hidden = true;

  if (lista.length <= 1) {
    erro.textContent = "É necessário manter pelo menos 1 responsável habilitado no sistema.";
    return;
  }

  const confirmar = window.confirm(
    `Deseja remover o responsável "${alvo.nome}" (${alvo.coren}) da lista de acesso?`
  );
  if (!confirmar) return;

  const novaLista = lista.filter((r) => r.usuario.toLowerCase() !== alvo.usuario.toLowerCase());
  salvarResponsaveis(novaLista);

  const usuarioInput = porId<HTMLInputElement>("login-usuario");
  const reconhecido = buscarResponsavelPorEntrada(usuarioInput.value, [alvo]);
  if (reconhecido) {
    usuarioInput.value = "";
    porId<HTMLInputElement>("login-senha").value = "";
  }

  if (sessaoAtiva && sessaoAtiva.usuario.toLowerCase() === alvo.usuario.toLowerCase()) {
    try {
      window.sessionStorage.removeItem(CHAVE_SESSAO);
    } catch {
      /* ignora */
    }
    sessaoAtiva = null;
    if (novaLista[0]) sincronizarResponsavelNaInterface(novaLista[0]);
  }

  erro.textContent = "";
  renderizarChipsResponsaveis();
  porId("login-identificado").textContent = `✓ Responsável ${nomeSemCargo(alvo.nome)} removido com sucesso.`;
  porId("login-identificado").classList.remove("login-identificado--aviso");
}

function renderizarChipsResponsaveis(): void {
  const container = porId("lista-chips-login");
  const lista = carregarResponsaveis();
  const usuarioInput = porId<HTMLInputElement>("login-usuario");
  const senhaInput = porId<HTMLInputElement>("login-senha");
  const turnoSelect = porId<HTMLSelectElement>("login-turno");
  const atualReconhecido = buscarResponsavelPorEntrada(usuarioInput.value, lista);
  const btnRestaurar = porId("btn-restaurar-responsaveis");

  btnRestaurar.hidden = !listaDifereDoPadrao(lista);
  preencherSugestoesDatalist();

  container.replaceChildren(
    ...lista.map((r) => {
      const item = criar("div", "login-chip-item");

      const btn = criar("button", "login-chip");
      btn.type = "button";
      btn.dataset.usuario = r.usuario;
      if (atualReconhecido && atualReconhecido.usuario === r.usuario) {
        btn.classList.add("login-chip--ativo");
      }

      const sigla = criar("span", "login-chip__sigla", r.sigla);
      const dados = criar("span", "login-chip__dados");
      dados.append(
        criar("strong", undefined, nomeSemCargo(r.nome)),
        criar("small", undefined, `${r.coren} • @${r.usuario}`)
      );

      btn.append(sigla, dados);
      btn.addEventListener("click", () => {
        usuarioInput.value = nomeSemCargo(r.nome);
        turnoSelect.value = r.turno;
        porId("login-erro").textContent = "";
        porId("btn-redefinir-senha").hidden = true;
        atualizarFeedbackIdentificacao();
        senhaInput.focus();
      });

      const btnExcluir = criar("button", "login-chip__excluir", "✕");
      btnExcluir.type = "button";
      btnExcluir.title = `Remover ${r.nome}`;
      btnExcluir.setAttribute("aria-label", `Remover responsável ${r.nome}`);
      btnExcluir.addEventListener("click", (e) => {
        e.stopPropagation();
        removerResponsavelHabilitado(r);
      });

      item.append(btn, btnExcluir);
      return item;
    })
  );

  atualizarFeedbackIdentificacao();
}

function abrirTelaLogin(modo: "entrar" | "cadastrar" = "entrar"): void {
  fecharPopoversTopo();
  const telaLogin = porId("tela-login");
  telaLogin.hidden = false;
  document.body.classList.add("bloqueado-login");
  alternarAbaLogin(modo);
  renderizarChipsResponsaveis();
}

function fecharTelaLogin(): void {
  const telaLogin = porId("tela-login");
  telaLogin.hidden = true;
  document.body.classList.remove("bloqueado-login");
}

function alternarAbaLogin(modo: "entrar" | "cadastrar"): void {
  const entrar = modo === "entrar";
  const abaEntrar = porId("aba-entrar");
  const abaCadastrar = porId("aba-cadastrar");
  const painelEntrar = porId("painel-entrar");
  const painelCadastrar = porId("painel-cadastrar");

  abaEntrar.classList.toggle("login-aba--ativa", entrar);
  abaEntrar.setAttribute("aria-selected", String(entrar));
  abaCadastrar.classList.toggle("login-aba--ativa", !entrar);
  abaCadastrar.setAttribute("aria-selected", String(!entrar));

  painelEntrar.hidden = !entrar;
  painelCadastrar.hidden = entrar;
  porId("login-erro").textContent = "";
  porId("btn-redefinir-senha").hidden = true;
  porId("cad-erro").textContent = "";
}

function autenticarSessao(resp: ResponsavelSistema): void {
  try {
    window.sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(resp));
  } catch {
    /* sem sessionStorage */
  }
  sincronizarResponsavelNaInterface(resp);
  fecharTelaLogin();
}

function encerrarSessao(modo: "entrar" | "cadastrar" = "entrar"): void {
  try {
    window.sessionStorage.removeItem(CHAVE_SESSAO);
  } catch {
    /* ignora */
  }
  sessaoAtiva = null;
  porId<HTMLInputElement>("login-senha").value = "";
  abrirTelaLogin(modo);
}

function configurarAutenticacaoEPerfil(): void {
  const inputUsuario = porId<HTMLInputElement>("login-usuario");
  const inputSenha = porId<HTMLInputElement>("login-senha");
  const btnLimpar = porId("btn-limpar-usuario");

  // 1. Abas da tela de login e restauração da lista padrão
  porId("aba-entrar").addEventListener("click", () => alternarAbaLogin("entrar"));
  porId("aba-cadastrar").addEventListener("click", () => alternarAbaLogin("cadastrar"));
  porId("btn-restaurar-responsaveis").addEventListener("click", () => {
    if (!window.confirm("Restaurar a lista original de responsáveis habilitados (Victor Barros, Ana Paula e Mariana Souza)?")) {
      return;
    }
    try {
      window.localStorage.removeItem(CHAVE_RESPONSAVEIS);
    } catch {
      /* ignora */
    }
    inputUsuario.value = "";
    inputSenha.value = "";
    porId("login-erro").textContent = "";
    porId("btn-redefinir-senha").hidden = true;
    renderizarChipsResponsaveis();
    porId("login-identificado").textContent = "✓ Lista padrão de responsáveis restaurada (senha: 1234).";
    porId("login-identificado").classList.remove("login-identificado--aviso");
  });

  // 2. Reconhecimento em tempo real ao digitar nome, usuário ou COREN + botão limpar
  inputUsuario.addEventListener("input", () => {
    porId("login-erro").textContent = "";
  porId("btn-redefinir-senha").hidden = true;
    const encontrado = buscarResponsavelPorEntrada(inputUsuario.value, carregarResponsaveis());
    if (encontrado) {
      porId<HTMLSelectElement>("login-turno").value = encontrado.turno;
    }
    atualizarFeedbackIdentificacao();
  });

  btnLimpar.addEventListener("click", () => {
    inputUsuario.value = "";
    porId("login-erro").textContent = "";
  porId("btn-redefinir-senha").hidden = true;
    atualizarFeedbackIdentificacao();
    inputUsuario.focus();
  });

  // 3. Botão Mostrar / Ocultar senha
  const btnVerSenha = porId("btn-ver-senha");
  btnVerSenha.addEventListener("click", () => {
    const visivel = inputSenha.type === "text";
    inputSenha.type = visivel ? "password" : "text";
    btnVerSenha.textContent = visivel ? "Mostrar" : "Ocultar";
    btnVerSenha.setAttribute("aria-pressed", String(!visivel));
  });

  // 4. Submissão de Login (aceita nome completo, primeiro nome, sem acento, usuário, sigla ou COREN)
  porId<HTMLFormElement>("painel-entrar").addEventListener("submit", (e) => {
    e.preventDefault();
    const termoBruto = inputUsuario.value.trim();
    const senha = inputSenha.value.trim();
    const turnoEscolhido = porId<HTMLSelectElement>("login-turno").value;
    const erro = porId("login-erro");

    if (!termoBruto || !senha) {
      erro.textContent = "Informe o nome/usuário do responsável e a senha de segurança.";
      return;
    }

    const lista = carregarResponsaveis();
    const encontrado = buscarResponsavelPorEntrada(termoBruto, lista);

    if (!encontrado) {
      erro.textContent = "Responsável não encontrado. Selecione um perfil abaixo ou cadastre na aba '+ Cadastrar Responsável'.";
      return;
    }

    const btnRedefinir = porId("btn-redefinir-senha");
    if (encontrado.senha !== senha) {
      erro.textContent = `Senha incorreta para ${encontrado.nome}.`;
      btnRedefinir.hidden = false;
      btnRedefinir.onclick = () => {
        const atualizados = carregarResponsaveis().map((r) =>
          r.usuario === encontrado.usuario ? { ...r, senha: "1234" } : r
        );
        salvarResponsaveis(atualizados);
        inputSenha.value = "1234";
        btnRedefinir.hidden = true;
        erro.textContent = "";
        porId("login-identificado").textContent = `✓ Senha de ${encontrado.nome} redefinida para 1234! Clique em Acessar.`;
      };
      return;
    }

    btnRedefinir.hidden = true;
    erro.textContent = "";
    autenticarSessao({ ...encontrado, turno: turnoEscolhido });
  });

  // 5. Cadastro de Novo Responsável (usuário opcional: gera automaticamente pelo primeiro nome se vazio)
  const cadNome = porId<HTMLInputElement>("cad-nome");
  const cadUsuario = porId<HTMLInputElement>("cad-usuario");
  cadNome.addEventListener("blur", () => {
    if (!cadUsuario.value.trim() && cadNome.value.trim()) {
      cadUsuario.value = gerarUsuarioAutomatico(cadNome.value, carregarResponsaveis());
    }
  });

  porId<HTMLFormElement>("painel-cadastrar").addEventListener("submit", (e) => {
    e.preventDefault();
    const nomeDigitado = cadNome.value.trim();
    const corenDigitado = porId<HTMLInputElement>("cad-coren").value.trim();
    const siglaDigitada = porId<HTMLInputElement>("cad-sigla").value.trim();
    const lista = carregarResponsaveis();
    const usuarioFinal = (cadUsuario.value.trim().toLowerCase().replace(/\s+/g, ".") || gerarUsuarioAutomatico(nomeDigitado, lista));
    const senha = porId<HTMLInputElement>("cad-senha").value.trim();
    const turno = porId<HTMLSelectElement>("cad-turno").value;
    const erro = porId("cad-erro");

    if (!nomeDigitado || !corenDigitado || senha.length < 4) {
      erro.textContent = "Informe o nome completo, o registro COREN e uma senha com pelo menos 4 caracteres.";
      return;
    }

    if (lista.some((r) => r.usuario.toLowerCase() === usuarioFinal)) {
      erro.textContent = `O usuário '${usuarioFinal}' já está em uso. Informe outro identificador no campo Usuário.`;
      return;
    }

    const novo: ResponsavelSistema = {
      usuario: usuarioFinal,
      senha,
      nome: nomeDigitado,
      coren: formatarCoren(corenDigitado),
      sigla: gerarSigla(nomeDigitado, siglaDigitada),
      turno,
    };

    lista.push(novo);
    salvarResponsaveis(lista);
    porId<HTMLFormElement>("painel-cadastrar").reset();
    erro.textContent = "";
    autenticarSessao(novo);
  });

  // 6. Botão "VB" (Menu de Perfil no topo direito)
  const btnPerfil = porId("btn-perfil");
  const popPerfil = porId("popover-perfil");

  btnPerfil.addEventListener("click", (e) => {
    e.stopPropagation();
    const vaiAbrir = popPerfil.hidden;
    fecharPopoversTopo();
    popPerfil.hidden = !vaiAbrir;
    btnPerfil.setAttribute("aria-expanded", String(vaiAbrir));
  });

  porId<HTMLSelectElement>("perfil-select-turno").addEventListener("change", (e) => {
    if (!sessaoAtiva) return;
    const novoTurno = (e.target as HTMLSelectElement).value;
    const atualizado: ResponsavelSistema = { ...sessaoAtiva, turno: novoTurno };
    autenticarSessao(atualizado);
  });

  porId("btn-perfil-config").addEventListener("click", () => {
    fecharPopoversTopo();
    window.location.hash = "#configuracoes";
  });

  porId("btn-perfil-trocar").addEventListener("click", () => {
    inputUsuario.value = "";
    encerrarSessao("entrar");
  });

  porId("btn-perfil-sair").addEventListener("click", () => {
    inputUsuario.value = "";
    encerrarSessao("entrar");
  });

  porId("btn-sair-mobile").addEventListener("click", () => {
    inputUsuario.value = "";
    encerrarSessao("entrar");
  });

  document.addEventListener("click", (e) => {
    const alvo = e.target as Node | null;
    if (!popPerfil.hidden && alvo && !popPerfil.contains(alvo) && !btnPerfil.contains(alvo)) {
      popPerfil.hidden = true;
      btnPerfil.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      fecharPopoversTopo();
    }
  });

  // 7. Verificar sessão autenticada na aba atual
  try {
    const salva = window.sessionStorage.getItem(CHAVE_SESSAO);
    if (salva) {
      const resp = JSON.parse(salva) as ResponsavelSistema;
      if (resp && resp.nome && resp.sigla) {
        sincronizarResponsavelNaInterface(resp);
        fecharTelaLogin();
        return;
      }
    }
  } catch {
    /* segue para tela de login */
  }

  // Campo de responsável inicia limpo e pronto para digitar qualquer nome ou clicar em um perfil
  const inicial = carregarResponsaveis()[0];
  if (inicial) {
    sincronizarResponsavelNaInterface(inicial);
  }
  inputUsuario.value = "";
  abrirTelaLogin("entrar");
}

// ---------- Início ----------
configurarFiltros();
configurarFormulario();
configurarConfiguracoes();
configurarAlertas();
configurarAutenticacaoEPerfil();
window.addEventListener("hashchange", mostrarTela);
mostrarTela();
void carregarDados();
// Auto-refresh (padrão 30 s; muda em Configurações): busca a API e reavalia os atrasos
agendarAtualizacao();
