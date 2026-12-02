"use strict";
/*
  Arquivo principal do servidor.
  Responsável por inicializar a aplicação, configurar
  os middlewares e registrar as rotas da API.
*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// Middlewares
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Serve os arquivos estáticos do Front-end (pasta public/)
app.use(express_1.default.static(path_1.default.join(__dirname, '..', 'public')));
// Rota de saúde para validar que a API está online
app.get('/api/status', (_req, res) => {
    res.json({
        status: 'online',
        sistema: 'Ponto Vital',
        timestamp: new Date().toISOString()
    });
});
app.listen(PORT, () => {
    console.log(`Servidor Ponto Vital rodando em http://localhost:${PORT}`);
});
