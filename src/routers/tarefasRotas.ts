/*
  Arquivo: tarefasRotas.ts
  Local: src/routers/
  Descrição: Responsável por definir as rotas da API relacionadas
  às tarefas de enfermagem, conectando os endpoints
  aos Controllers responsáveis pelas operações.
*/

import express from 'express'; // Importando o módulo Express para criar o roteador
import { criarTarefa, listarTarefas ,concluirTarefa, encerrarInternacao, delegarTarefa } from '../controllers/tarefasControlador'; // Importando as funções do controlador de tarefas
import { exigirPerfil } from '../controllers/autenticacaoControlador';

const router = express.Router(); // Instanciando o roteador do Express

router.get('/tarefas', exigirPerfil('admin', 'enfermeiro_chefe', 'enfermeiro', 'tecnico'), listarTarefas);
router.post('/tarefas', exigirPerfil('admin', 'enfermeiro_chefe'), criarTarefa); // Definindo a rota POST /api/tarefas que chama a função criarTarefa do controlador
router.patch('/tarefas/:id/concluir', exigirPerfil('admin', 'enfermeiro', 'tecnico'), concluirTarefa); // Definindo a rota PATCH /api/tarefas/:id/concluir para dar baixa na tarefa
router.patch('/tarefas/:id/delegar', exigirPerfil('admin', 'enfermeiro_chefe'), delegarTarefa);

// Registro de desfecho restrito ao administrador e ao enfermeiro-chefe.
router.patch('/internacoes/:id/desfecho', exigirPerfil('admin', 'enfermeiro_chefe'), encerrarInternacao);
export default router; // Exportando o roteador para ser utilizado em outros módulos da aplicação