"use strict";
/*
  Responsável por definir as rotas da API relacionadas
  às tarefas de enfermagem, conectando os endpoints
  aos Controllers responsáveis pelas operações.
*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// Importações necessárias
const express_1 = __importDefault(require("express"));
const tarefasController_1 = require("../controllers/tarefasController");
const router = express_1.default.Router();
// Definição das rotas
router.get('/tarefas', tarefasController_1.getTarefas);
router.post('/tarefas', tarefasController_1.createTarefa);
router.put('/tarefas/:id', tarefasController_1.updateTarefa);
router.delete('/tarefas/:id', tarefasController_1.deleteTarefa);
exports.default = router;
