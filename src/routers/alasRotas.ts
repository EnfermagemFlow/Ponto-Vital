/*
  Arquivo: alasRotas.ts
  Local: src/routers/
  Descrição: Responsável por definir as rotas da API relacionadas.

  Atualizado em: 07/12/2026 ás 22:30
*/

import express from 'express';//Importando o módulo Express para criar o roteador
import {listarAlas} from '../controllers/alasControlador';//Importando a função listarAlas do controlador de alas

const router = express.Router(); //Instanciando o roteador do Express

router.get('/alas', listarAlas);//Definindo a rota GET /alas que chama a função listarAlas do controlador

export default router;//Exportando o roteador para ser utilizado em outros módulos da aplicação