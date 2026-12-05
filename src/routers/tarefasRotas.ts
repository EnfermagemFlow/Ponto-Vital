/*
  Responsável por definir as rotas da API relacionadas
  às tarefas de enfermagem, conectando os endpoints
  aos Controllers responsáveis pelas operações.
*/
import express from 'express'; // Importando o módulo Express para criar o roteador
import { criarTarefa, concluirTarefa } from '../controllers/tarefasControlador'; // Importando as funções do controlador de tarefas

const router = express.Router(); // Instanciando o roteador do Express

router.post('/tarefas', criarTarefa); // Definindo a rota POST /api/tarefas que chama a função criarTarefa do controlador
router.patch('/tarefas/:id/concluir', concluirTarefa); // Definindo a rota PATCH /api/tarefas/:id/concluir para dar baixa na tarefa

export default router; // Exportando o roteador para ser utilizado em outros módulos da aplicação