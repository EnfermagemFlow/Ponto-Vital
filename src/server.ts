/*
  Arquivo principal do servidor.
  Responsável por inicializar a aplicação, configurar
  os middlewares e registrar as rotas da API.
*/

import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import alasRotas from './routers/alasRotas';
import tarefasRotas from './routers/tarefasRotas';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Serve os arquivos estáticos do Front-end (pasta public/)
app.use(express.static(path.join(__dirname, '..', 'public')));

// Rota de saúde para validar que a API está online
app.get('/api/status', (_req: Request, res: Response) => {
  res.json({
    status: 'online',
    sistema: 'Ponto Vital',
    timestamp: new Date().toISOString()
  });
});

// Registra as rotas
app.use(alasRotas);
// Rotas da API
app.use('/api', tarefasRotas);

app.listen(PORT, () => {
  console.log(`Servidor Ponto Vital rodando em http://localhost:${PORT}`);
});