/*
  Responsável por controlar as funcionalidades relacionadas
  às tarefas de enfermagem, processando as requisições
  e executando as operações necessárias.
*/
import { Request, Response } from 'express';
import pool from '../config/db';

export const criarTarefa = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { leito, descricao, horario_limite, ala_id, prioridade, responsavel } = req.body;

    // 1. Validação estrita de obrigatoriedade (Critério de Aceite da Issue #7)
    const camposFaltando: string[] = [];

    if (!leito || !String(leito).trim()) camposFaltando.push('leito');
    if (!descricao || !String(descricao).trim()) camposFaltando.push('descricao');
    if (!horario_limite || !String(horario_limite).trim()) camposFaltando.push('horario_limite');
    if (ala_id === undefined || ala_id === null || String(ala_id).trim() === '') {
      camposFaltando.push('ala_id');
    }
    if (!prioridade || !String(prioridade).trim()) camposFaltando.push('prioridade');
    if (!responsavel || !String(responsavel).trim()) camposFaltando.push('responsavel');

    if (camposFaltando.length > 0) {
      return res.status(400).json({
        erro: 'Todos os campos são obrigatórios: leito, descricao, horario_limite, ala_id, prioridade e responsavel.',
        campos_faltando: camposFaltando
      });
    }

    // 2. Validação numérica do ID da ala hospitalar
    const alaIdNum = Number(ala_id);
    if (Number.isNaN(alaIdNum)) {
      return res.status(400).json({
        erro: 'O campo ala_id deve ser um número inteiro válido.'
      });
    }

    // 3. Persistência no PostgreSQL
    const query = `
      INSERT INTO tarefas_cuidado (
        leito,
        descricao,
        horario_limite,
        ala_id,
        prioridade,
        responsavel,
        concluida
      )
      VALUES ($1, $2, $3, $4, $5, $6, FALSE)
      RETURNING *
    `;

    const values = [
      String(leito).trim(),
      String(descricao).trim(),
      String(horario_limite).trim(),
      alaIdNum,
      String(prioridade).trim(),
      String(responsavel).trim()
    ];

    const resultado = await pool.query(query, values);

    return res.status(201).json({
      mensagem: 'Rotina assistencial cadastrada com sucesso.',
      tarefa: resultado.rows[0]
    });
  } catch (error: any) {
    // Trata erro de chave estrangeira caso ala_id não exista no banco (código Postgres 23503)
    if (error.code === '23503') {
      return res.status(400).json({
        erro: 'A ala hospitalar informada (ala_id) não existe.'
      });
    }

    console.error('Erro ao cadastrar tarefa:', error);
    return res.status(500).json({
      erro: 'Erro interno do servidor ao cadastrar a tarefa.'
    });
  }
};