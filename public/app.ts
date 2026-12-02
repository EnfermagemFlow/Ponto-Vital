/*
  Arquivo responsável pelas funcionalidades do frontend.
  Aqui são implementadas as interações do usuário,
  manipulação dos elementos da página e comunicação com a API.
*/
import { EscalaPlantao, TarefaEnfermagem, AlaDTO, FiltroStatus, Prioridade } from './models.js';
import { listarAlas, listarTarefas, criarTarefa, concluirTarefa } from './api.js';

// ---------- Acesso seguro ao DOM ----------
function obter<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Elemento #${id} não encontrado no HTML.`);
  }
  return el as T;
}

const form = obter<HTMLFormElement>('form-tarefa');
const inputLeito = obter<HTMLInputElement>('leito');
const selectAlaForm = obter<HTMLSelectElement>('ala-form');
const textareaDescricao = obter<HTMLTextAreaElement>('descricao');
const inputHorario = obter<HTMLInputElement>('horario');
const selectPrioridade = obter<HTMLSelectElement>('prioridade');
const inputResponsavel = obter<HTMLInputElement>('responsavel');

const erroLeito = obter<HTMLSpanElement>('erro-leito');
const erroAla = obter<HTMLSpanElement>('erro-ala');
const erroDescricao = obter<HTMLSpanElement>('erro-descricao');
const erroHorario = obter<HTMLSpanElement>('erro-horario');

const selectFiltroAla = obter<HTMLSelectElement>('filtro-ala');
const selectFiltroStatus = obter<HTMLSelectElement>('filtro-status');

const loading = obter<HTMLParagraphElement>('loading');
const erroBloco = obter<HTMLDivElement>('erro-geral');
const erroMsg = obter<HTMLParagraphElement>('erro-geral-msg');
const btnTentar = obter<HTMLButtonElement>('btn-tentar');
const lista = obter<HTMLUListElement>('lista-tarefas');
const aviso = obter<HTMLParagraphElement>('aviso');

const indTotal = obter<HTMLElement>('ind-total');
const indConcluidas = obter<HTMLElement>('ind-concluidas');
const indAtrasadas = obter<HTMLElement>('ind-atrasadas');
const indPercentual = obter<HTMLElement>('ind-percentual');
const barra = obter<HTMLProgressElement>('barra-progresso');

// ---------- Estado da aplicação ----------
const escala = new EscalaPlantao();
const alas = new Map<number, string>();

// ---------- Auxiliares de UI ----------
type EstadoTela = 'loading' | 'error' | 'success';

function mostrar(estado: EstadoTela): void {
  loading.classList.toggle('oculto', estado !== 'loading');
  erroBloco.classList.toggle('oculto', estado !== 'error');
  lista.classList.toggle('oculto', estado !== 'success');
}

function exibirErro(input: HTMLElement, span: HTMLSpanElement, mensagem: string): void {
  span.textContent = mensagem; // textContent evita XSS
  const invalido = mensagem !== '';
  input.classList.toggle('borda-erro', invalido);
  input.setAttribute('aria-invalid', String(invalido));
}

function avisar(texto: string): void {
  aviso.textContent = texto;
}

const ROTULO_PRIORIDADE: Record<Prioridade, string> = {
  baixa: 'Prioridade baixa',
  media: 'Prioridade média',
  alta: 'Prioridade alta',
};

// ---------- Filtros ----------
function alaSelecionada(): number | null {
  return selectFiltroAla.value === '' ? null : Number(selectFiltroAla.value);
}

// ---------- Renderização ----------
function renderizarIndicadores(): void {
  const agora = new Date();
  const percentual = escala.percentualConclusao();
  indTotal.textContent = String(escala.total());
  indConcluidas.textContent = String(escala.totalConcluidas());
  indAtrasadas.textContent = String(escala.totalAtrasadas(agora));
  indPercentual.textContent = `${percentual}%`;
  barra.value = percentual;
}

function criarItem(tarefa: TarefaEnfermagem, agora: Date): HTMLLIElement {
  const li = document.createElement('li');
  li.classList.add('tarefa');
  const atrasada = tarefa.estaAtrasada(agora);
  if (atrasada) li.classList.add('atrasada');
  if (tarefa.concluida) li.classList.add('concluida');

  const topo = document.createElement('div');
  topo.classList.add('tarefa-topo');

  const titulo = document.createElement('strong');
  titulo.textContent = `Leito ${tarefa.leito}`;
  topo.appendChild(titulo);

  const nomeAla = alas.get(tarefa.alaId) ?? 'Ala não informada';
  const ala = document.createElement('span');
  ala.classList.add('etiqueta');
  ala.textContent = nomeAla;
  topo.appendChild(ala);

  const prioridade = document.createElement('span');
  prioridade.classList.add('etiqueta', `prio-${tarefa.prioridade}`);
  prioridade.textContent = ROTULO_PRIORIDADE[tarefa.prioridade];
  topo.appendChild(prioridade);

  // Estado em texto (não depende só de cor, por acessibilidade)
  if (atrasada) {
    const badge = document.createElement('span');
    badge.classList.add('etiqueta', 'badge-atraso');
    badge.textContent = '⚠ ATRASADA';
    topo.appendChild(badge);
  } else if (tarefa.concluida) {
    const badge = document.createElement('span');
    badge.classList.add('etiqueta', 'badge-ok');
    badge.textContent = '✔ Concluída';
    topo.appendChild(badge);
  }
  li.appendChild(topo);

  const desc = document.createElement('p');
  desc.textContent = tarefa.descricao;
  li.appendChild(desc);

  const rodape = document.createElement('div');
  rodape.classList.add('tarefa-rodape');

  const info = document.createElement('small');
  const resp = tarefa.responsavel !== '' ? ` • Responsável: ${tarefa.responsavel}` : '';
  info.textContent = `Limite: ${tarefa.horarioLimite.slice(0, 5)}${resp}`;
  rodape.appendChild(info);

  if (!tarefa.concluida) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.classList.add('btn-concluir');
    botao.dataset.id = String(tarefa.id);
    botao.textContent = 'Marcar como realizado';
    botao.setAttribute('aria-label', `Marcar como realizado o cuidado do leito ${tarefa.leito}`);
    rodape.appendChild(botao);
  }
  li.appendChild(rodape);

  return li;
}

function renderizarLista(): void {
  const agora = new Date();
  const status = selectFiltroStatus.value as FiltroStatus;
  const tarefas = escala
    .filtrar(alaSelecionada(), status)
    .sort((a, b) => {
      if (a.concluida !== b.concluida) return a.concluida ? 1 : -1; // pendentes primeiro
      return a.horarioLimite.localeCompare(b.horarioLimite);
    });

  lista.innerHTML = '';
  if (tarefas.length === 0) {
    const vazio = document.createElement('li');
    vazio.classList.add('vazio');
    vazio.textContent = 'Nenhum cuidado encontrado para este filtro.';
    lista.appendChild(vazio);
    return;
  }
  for (const t of tarefas) {
    lista.appendChild(criarItem(t, agora));
  }
}

function atualizarTela(): void {
  renderizarIndicadores();
  renderizarLista();
}

// ---------- Selects de ala ----------
function preencherAlas(listaAlas: AlaDTO[]): void {
  alas.clear();
  selectAlaForm.length = 1; // mantém só a opção "Selecione"
  selectFiltroAla.length = 1; // mantém só "Todas as alas"
  for (const a of listaAlas) {
    alas.set(a.id, a.nome);
    selectAlaForm.add(new Option(a.nome, String(a.id)));
    selectFiltroAla.add(new Option(a.nome, String(a.id)));
  }
}

// ---------- Carga inicial ----------
async function carregar(): Promise<void> {
  mostrar('loading');
  try {
    const [listaAlas, listaTarefas] = await Promise.all([listarAlas(), listarTarefas()]);
    preencherAlas(listaAlas);
    escala.definirTarefas(listaTarefas);
    atualizarTela();
    mostrar('success');
  } catch {
    erroMsg.textContent = 'Não foi possível carregar os cuidados. Verifique se o servidor está ligado.';
    mostrar('error');
  }
}

// ---------- Validação do formulário (RF01) ----------
function validarFormulario(): HTMLElement | null {
  let primeiro: HTMLElement | null = null;

  const checar = (campo: HTMLElement, span: HTMLSpanElement, mensagem: string): void => {
    exibirErro(campo, span, mensagem);
    if (mensagem !== '' && primeiro === null) primeiro = campo;
  };

  checar(inputLeito, erroLeito, inputLeito.value.trim() === '' ? 'Informe o leito.' : '');
  checar(selectAlaForm, erroAla, selectAlaForm.value === '' ? 'Selecione a ala.' : '');
  checar(
    textareaDescricao,
    erroDescricao,
    textareaDescricao.value.trim() === '' ? 'Descreva o procedimento.' : '',
  );
  checar(inputHorario, erroHorario, inputHorario.value === '' ? 'Informe o horário limite.' : '');

  return primeiro;
}

// ---------- Eventos ----------
form.addEventListener('submit', async (e: SubmitEvent) => {
  e.preventDefault();
  avisar('');

  const primeiroInvalido = validarFormulario();
  if (primeiroInvalido !== null) {
    primeiroInvalido.focus();
    return;
  }

  const dados = {
    leito: inputLeito.value.trim(),
    descricao: textareaDescricao.value.trim(),
    horario_limite: inputHorario.value,
    ala_id: Number(selectAlaForm.value),
    prioridade: selectPrioridade.value as Prioridade,
    responsavel: inputResponsavel.value.trim(),
  };

  try {
    const criada = await criarTarefa(dados);
    escala.adicionar(new TarefaEnfermagem({ ...dados, ...criada }));
    form.reset();
    atualizarTela();
    avisar('Cuidado cadastrado com sucesso.');
  } catch {
    avisar('Não foi possível cadastrar o cuidado. Tente novamente.');
  }
});

lista.addEventListener('click', async (e: MouseEvent) => {
  const alvo = e.target as HTMLElement;
  const botao = alvo.closest<HTMLButtonElement>('button.btn-concluir');
  if (!botao) return;

  const tarefa = escala.buscarPorId(Number(botao.dataset.id));
  if (!tarefa) return;

  botao.disabled = true;
  try {
    await concluirTarefa(tarefa.id); // 1) avisa o servidor
    tarefa.concluir(); // 2) atualiza o objeto local
    atualizarTela(); // 3) recalcula % e redesenha, sem recarregar a página
    avisar(`Cuidado do leito ${tarefa.leito} marcado como realizado.`);
  } catch {
    botao.disabled = false;
    avisar('Não foi possível registrar a conclusão. Tente novamente.');
  }
});

selectFiltroAla.addEventListener('change', renderizarLista);
selectFiltroStatus.addEventListener('change', renderizarLista);
btnTentar.addEventListener('click', carregar);

// Limpa o erro de cada campo quando o usuário volta a digitar
inputLeito.addEventListener('input', () => exibirErro(inputLeito, erroLeito, ''));
selectAlaForm.addEventListener('change', () => exibirErro(selectAlaForm, erroAla, ''));
textareaDescricao.addEventListener('input', () => exibirErro(textareaDescricao, erroDescricao, ''));
inputHorario.addEventListener('input', () => exibirErro(inputHorario, erroHorario, ''));

// RF03: a cada 30 s reavalia os atrasos, sem precisar recarregar a página
setInterval(() => {
  if (escala.total() > 0) atualizarTela();
}, 30_000);

void carregar();
