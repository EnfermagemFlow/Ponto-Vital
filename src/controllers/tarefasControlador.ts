/*
  Arquivo: tarefasControlador.ts
  Local: src/controllers/
  Descrição: Responsável por controlar as funcionalidades relacionadas
  às tarefas de enfermagem, processando as requisições
  e executando as operações necessárias.

  Atualizado em: 03/12/2026 ás 19:14
*/

import {Request, Response} from 'express'; //Importando os tipos Request e Response do Express
import {pool} from '../config/db'; //Importe a conexão do banco de dados (src/config/db.ts).

/*  Crie uma função assíncrona para listar as alas, executando
uma consulta SELECT na tabela alas_hospitalares ordenada
pelo nome.
*/

export async function listarTarefas(req: Request, res: Response){
  /*Retorna o resultado em formato JSON com status HTTP 200
  (ou status 500 caso ocorra erro na consulta).*/
  try{
    const resultado = await pool.query('SELECT * FROM tarefas ORDER BY nome')
    return res.status(200).json(resultado.rows)
  }catch{
    return res.status(500).json({mensagem: 'Falha ao buscar tarefas.'})
  }
}