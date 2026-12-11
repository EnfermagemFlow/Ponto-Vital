/*
  Arquivo principal do servidor.
  Responsável por inicializar a aplicação, configurar
  os middlewares e registrar as rotas da API.
*/

import express, { Request, Response } from 'express';
import { entrar, sair, exigirSessao, exigirPerfil, cadastrar, listarProfissionais } from './controllers/autenticacaoControlador';
import path from 'path';
import dotenv from 'dotenv';
import alasRotas from './routers/alasRotas';
import tarefasRotas from './routers/tarefasRotas';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use((req, res, next) => {
  if (req.headers['sec-fetch-site'] === 'cross-site') return res.status(403).json({erro: 'Origem inválida.'});
  next();
});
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
app.post('/api/login', entrar);
app.post('/api/logout', sair);

// Proteção das rotas por sessão autenticada
app.use('/api', exigirSessao);

app.get('/api/sessao', (_req, res) => res.json(res.locals.profissional));

// Cadastro restrito ao administrador e enfermeiro-chefe
app.post(
  '/api/cadastro',
  exigirPerfil('admin', 'enfermeiro_chefe'),
  cadastrar
);

// Profissionais disponíveis para delegação.
app.get(
  '/api/profissionais',
  exigirPerfil('admin', 'enfermeiro_chefe'),
  listarProfissionais
);

app.use('/api', alasRotas);

// Rotas da API
app.use('/api', tarefasRotas);

app.listen(PORT, () => {
  console.log(`Servidor Ponto Vital rodando em http://localhost:${PORT}`);
});