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

/* Lista tarefas com filtros opcionais por ala e conclusão. */
export async function listarTarefas(req: Request, res: Response){
  try {
    const { ala_id, concluida } = req.query;
    const filtros: string[] = [];
    const valores: (number | boolean)[] = [];
    const profissional = res.locals.profissional;
    if (['enfermeiro', 'tecnico'].includes(profissional.perfil)) {
      valores.push(profissional.id);
      filtros.push(`delegado_para = $${valores.length}`);
    }
    if (ala_id !== undefined) {
      const id = Number(ala_id);
      if (typeof ala_id !== 'string' || !Number.isSafeInteger(id) || id <= 0)
        return res.status(400).json({ erro: 'ala_id inválido.' });
      valores.push(id);
      filtros.push(`ala_id = $${valores.length}`);
    }
    if (concluida !== undefined) {
      if (concluida !== 'true' && concluida !== 'false')
        return res.status(400).json({ erro: 'concluida deve ser true ou false.' });
      valores.push(concluida === 'true');
      filtros.push(`concluida = $${valores.length}`);
    }
    const resultado = await pool.query(`SELECT *, data::text AS data, responsavel_turno AS responsavel,
      (NOT concluida AND (COALESCE(data, CURRENT_DATE) + horario_limite) < LOCALTIMESTAMP AND status_paciente IN ('Internado','Em Alta')) AS atrasada
      FROM tarefas_cuidado ${filtros.length ? 'WHERE ' + filtros.join(' AND ') : ''}
      ORDER BY horario_limite, id`, valores);
    return res.status(200).json(resultado.rows);
  } catch (error) {
    console.error('Erro ao listar tarefas:', error);
    return res.status(500).json({mensagem: 'Falha ao buscar tarefas.'});
  }
}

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
      responsavel, data, paciente, tipo, internacao_id, delegado_para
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

    if (data !== undefined && (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)))
      return res.status(400).json({ erro: 'Data inválida.' });
    if (paciente !== undefined && typeof paciente !== 'string')
      return res.status(400).json({ erro: 'Paciente inválido.' });
    if (tipo !== undefined && !['medicacao', 'curativo', 'sinais'].includes(tipo))
      return res.status(400).json({ erro: 'Tipo inválido.' });

    // Validação do profissional delegado (ID individual)
    if (!Number.isSafeInteger(delegado_para) || delegado_para <= 0)
      return res.status(400).json({ erro: 'Informe o ID do profissional delegado.' });

    // 5. Persistência no PostgreSQL
    const cliente = await pool.connect();
    try {
    await cliente.query('BEGIN');
    const delegado = await cliente.query(
      "SELECT id, nome FROM enfermeiros WHERE id=$1 AND ativo=TRUE AND perfil IN ('enfermeiro','tecnico') FOR SHARE",
      [delegado_para]
    );
    if (!delegado.rowCount) {
      await cliente.query('ROLLBACK');
      return res.status(400).json({ erro: 'Profissional delegado inválido ou inativo.' });
    }
    let internacao: number;
    if (internacao_id != null) {
      if (!Number.isSafeInteger(internacao_id) || internacao_id <= 0) { await cliente.query('ROLLBACK'); return res.status(400).json({erro: 'Internação inválida.'}); }
      const r = await cliente.query("SELECT id FROM internacoes WHERE id=$1 AND ala_id=$2 AND leito=$3 AND paciente IS NOT DISTINCT FROM $4 AND status IN ('Internado','Em Alta') FOR UPDATE", [internacao_id, alaIdNum, String(leito).trim(), paciente?.trim() || null]);
      if (!r.rowCount) { await cliente.query('ROLLBACK'); return res.status(409).json({erro: 'Internação encerrada ou dados divergentes.'}); }
      internacao = internacao_id;
    } else {
      const r = await cliente.query("INSERT INTO internacoes(ala_id,leito,paciente) VALUES($1,$2,$3) RETURNING id", [alaIdNum,String(leito).trim(),paciente?.trim() || null]);
      internacao = r.rows[0].id;
    }
    const query = `
      INSERT INTO tarefas_cuidado (
        leito,
        descricao,
        horario_limite,
        ala_id,
        prioridade,
        responsavel_turno,
        concluida, data, paciente, tipo, internacao_id, enfermeiro_id, status_paciente, delegado_para, delegado_por, delegado_em
      )
      VALUES ($1, $2, $3, $4, $5, $6, FALSE, COALESCE($7::date, CURRENT_DATE), $8, $9, $10, $11, (SELECT status FROM internacoes WHERE id=$10), $12, $11, now())
      RETURNING *, data::text AS data, responsavel_turno AS responsavel
    `;

    const values = [
      String(leito).trim(),
      descricao.trim(),
      horario_limite.trim(),
      alaIdNum,
      prioridade.trim(),
      delegado.rows[0].nome, data ?? null, paciente?.trim() || null, tipo ?? null, internacao, res.locals.profissional.id, delegado_para
    ];

    const resultado = await cliente.query(query, values);
    await cliente.query('COMMIT');

    // 6. Retorno compatível com o front-end
    return res.status(201).json(resultado.rows[0]);
    } catch(e) { await cliente.query('ROLLBACK'); throw e; } finally { cliente.release(); }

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
      SET concluida = TRUE, concluido_por = $2, concluido_em = now()
      WHERE id = $1 AND (delegado_para = $2 OR $3::boolean) AND NOT concluida AND status_paciente IN ('Internado','Em Alta')
      RETURNING *, data::text AS data, responsavel_turno AS responsavel
    `;

    const resultado = await pool.query(query, [id, res.locals.profissional.id, res.locals.profissional.perfil === 'admin']);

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

// Desfecho explícito da internação, sem marcar cuidados pendentes como realizados.
export async function encerrarInternacao(req: Request, res: Response) {
 const id=Number(req.params.id), status=req.body?.status;
 if(!Number.isSafeInteger(id)||id<=0||!['Alta por recuperação','Óbito'].includes(status)) return res.status(400).json({erro:'Desfecho inválido.'});
 const c=await pool.connect();
 try {
 await c.query('BEGIN');
 const r=await c.query("UPDATE internacoes SET status=$2, encerrado_em=now(), encerrado_por=$3 WHERE id=$1 AND status IN ('Internado','Em Alta') RETURNING *",[id,status,res.locals.profissional.id]);
 if(!r.rowCount){await c.query('ROLLBACK');return res.status(409).json({erro:'Internação inexistente ou encerrada.'});}
 await c.query('UPDATE tarefas_cuidado SET status_paciente=$2 WHERE internacao_id=$1',[id,status]);
 await c.query('COMMIT');return res.json(r.rows[0]);
 } catch {await c.query('ROLLBACK');return res.status(500).json({erro:'Falha ao registrar desfecho.'});} finally {c.release();}
}

// Delegação de tarefas pendentes, inclusive registros anteriores à migração.
export async function delegarTarefa(req: Request, res: Response) {
  const id = Number(req.params.id);
  const delegado = req.body?.delegado_para;
  if (!Number.isSafeInteger(id) || id <= 0 || !Number.isSafeInteger(delegado) || delegado <= 0)
    return res.status(400).json({ erro: 'Identificadores inválidos.' });
  try {
    const resultado = await pool.query(`
      UPDATE tarefas_cuidado t SET delegado_para = p.id, delegado_por = $3,
        delegado_em = now(), responsavel_turno = p.nome
      FROM enfermeiros p
      WHERE t.id = $1 AND p.id = $2 AND p.ativo = TRUE
        AND p.perfil IN ('enfermeiro','tecnico') AND NOT t.concluida
        AND t.status_paciente IN ('Internado','Em Alta')
      RETURNING t.*, t.data::text AS data, t.responsavel_turno AS responsavel`,
      [id, delegado, res.locals.profissional.id]);
    if (!resultado.rowCount) return res.status(409).json({ erro: 'Tarefa ou profissional indisponível.' });
    return res.json(resultado.rows[0]);
  } catch (error) {
    console.error('Erro ao delegar tarefa:', error);
    return res.status(500).json({ erro: 'Falha ao delegar tarefa.' });
  }
}
