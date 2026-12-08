/*
  Responsável por controlar as funcionalidades relacionadas
  às alas do sistema, processando as requisições e
  retornando as respostas correspondentes.
*/

/*
Controlador de Alas (src/controllers/alasControlador.ts)
*/
import {Request, Response} from 'express';
/*
Importe a conexão do banco de dados (src/config/db.ts).
*/
import {pool} from '../config/db';

/*
Crie uma função assíncrona para listar as alas, executando
uma consulta SELECT na tabela alas_hospitalares ordenada
pelo nome.
*/

export async function listarAlas(req: Request, res: Response){
  /*Retorna o resultado em formato JSON com status HTTP 200
  (ou status 500 caso ocorra erro na consulta).*/
  try{
    const resultado = await pool.query('SELECT * FROM alas_hospitalares ORDER BY nome')
    return res.status(200).json(resultado.rows)
  }catch{
    return res.status(500).json({mensagem: 'Falha ao buscar as alas hospitalares.'})
  }
}
