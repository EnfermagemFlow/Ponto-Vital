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
*/

import { Request, Response } from 'express';
import { pool } from '../config/db';

export const criarTarefa = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const {
      leito,
      descricao,
      horario_limite,
      ala_id,
      prioridade,
      responsavel
    } = req.body ?? {};

    // 1. Validação dos campos obrigatórios
    const camposFaltando: string[] = [];

    const leitoValido = typeof leito === 'string' || typeof leito === 'number';
    const descricaoValida = typeof descricao === 'string';
    const horarioValido = typeof horario_limite === 'string';
    const prioridadeValida = typeof prioridade === 'string';
    const responsavelValido = typeof responsavel === 'string';
    const alaValida = typeof ala_id === 'number' || typeof ala_id === 'string';

    if(!leitoValido || !String(leito).trim()) camposFaltando.push('leito');
    if(!descricaoValida || !descricao.trim()) camposFaltando.push('descricao');
    if(!horarioValido || !horario_limite.trim()) camposFaltando.push('horario_limite');
    if(!alaValida || String(ala_id).trim() === '') camposFaltando.push('ala_id');
    if(!prioridadeValida || !prioridade.trim()) camposFaltando.push('prioridade');
    if(!responsavelValido || !responsavel.trim()) camposFaltando.push('responsavel')

    if (camposFaltando.length > 0) {
      return res.status(400).json({
        erro: 'Existem campos obrigatórios ausentes ou inválidos.',
        campos_faltando: camposFaltando
      });
    }

    // 2. Validação numérica do ID da ala hospitalar
    const alaIdNum = Number(ala_id);

    if (
      !['number', 'string'].includes(typeof ala_id) ||
      !Number.isSafeInteger(alaIdNum) ||
      alaIdNum <= 0
    ) {
      return res.status(400).json({
        erro: 'O campo ala_id deve ser um número inteiro positivo.'
      });
    }

    // 3. Validação do horário limite
    const formatoHorario = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (!formatoHorario.test(horario_limite.trim())) {
      return res.status(400).json({
        erro: 'O horário limite deve estar no formato HH:MM.'
      });
    }

    // 4. Validação da prioridade
    const prioridadesPermitidas = [
      'Baixa',
      'Normal',
      'Média',
      'Alta'
    ];

    if (!prioridadesPermitidas.includes(prioridade.trim())) {
      return res.status(400).json({
        erro: 'Prioridade inválida.',
        prioridades_permitidas: prioridadesPermitidas
      });
    }

    // 5. Persistência no PostgreSQL
    const query = `
      INSERT INTO tarefas_cuidado (
        leito,
        descricao,
        horario_limite,
        ala_id,
        prioridade,
        responsavel_turno,
        concluida
      )
      VALUES ($1, $2, $3, $4, $5, $6, FALSE)
      RETURNING *, responsavel_turno AS responsavel
    `;

    const values = [
      String(leito).trim(),
      descricao.trim(),
      horario_limite.trim(),
      alaIdNum,
      prioridade.trim(),
      responsavel.trim()
    ];

    const resultado = await pool.query(query, values);

    // 6. Retorno compatível com o front-end
    return res.status(201).json(resultado.rows[0]);

  } catch (error: unknown) {

    const erro = error as { code?: string };

    // Trata erro de chave estrangeira
    if (erro?.code === '23503') {
      return res.status(400).json({
        erro: 'A ala hospitalar informada não existe.'
      });
    }

    // Trata violações de restrições do PostgreSQL
    if (
      erro?.code === '23514' ||
      erro?.code === '23502' ||
      erro?.code === '22001' ||
      erro?.code === '22007' ||
      erro?.code === '22008' ||
      erro?.code === '22P02'
    ) {
      return res.status(400).json({
        erro: 'Os dados informados são inválidos.'
      });
    }

    console.error('Erro ao cadastrar tarefa:', error);

    return res.status(500).json({
      erro: 'Erro interno do servidor ao cadastrar a tarefa.'
    });
  }
};

// 7. Conclusão da tarefa assistencial (RF02)
export const concluirTarefa = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        erro: 'O ID da tarefa deve ser um número inteiro positivo.'
      });
    }

    const query = `
      UPDATE tarefas_cuidado
      SET concluida = TRUE
      WHERE id = $1
      RETURNING *, responsavel_turno AS responsavel
    `;

    const resultado = await pool.query(query, [id]);

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        erro: 'Tarefa não encontrada.'
      });
    }

    return res.status(200).json(resultado.rows[0]);

  } catch (error: unknown) {
    console.error('Erro ao concluir tarefa:', error);

    return res.status(500).json({
      erro: 'Erro interno do servidor ao concluir a tarefa.'
    });
  }
};
