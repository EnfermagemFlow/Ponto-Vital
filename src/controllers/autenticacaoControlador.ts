
// Importação das dependências utilizadas pelo controlador.
import { Request, Response, NextFunction } from 'express';
import { randomBytes } from 'crypto';
import { pool } from '../config/db';

// Armazena temporariamente as sessões dos profissionais autenticados.
// Cada sessão possui o ID do profissional e seu prazo de expiração.
const sessoes = new Map<string, { id: number; exp: number }>();

// Controla as tentativas de login por endereço IP,
// limitando tentativas excessivas de autenticação.
const tentativas = new Map<string, { n: number; ate: number }>();

// Extrai o token de autenticação armazenado no cookie da requisição.
function token(req: Request) {
    return /(?:^|;\s*)pv_sessao=([a-f0-9]{64})(?:;|$)/
        .exec(req.headers.cookie ?? '')?.[1] ?? '';
}

// Configura os mecanismos de segurança do cookie de sessão.
const cookie = {
    httpOnly: true, // Impede o acesso ao cookie pelo JavaScript do navegador.
    sameSite: 'strict' as const, // Restringe o envio em requisições entre sites.
    secure: process.env.NODE_ENV === 'production', // Exige HTTPS em produção.
    path: '/api' // Restringe o cookie às rotas da API.
};

// ======================================================
// AUTENTICAÇÃO DO PROFISSIONAL
// ======================================================

// Realiza o login e cria uma sessão para o profissional autenticado.
export async function entrar(req: Request, res: Response) {

    // Recebe as credenciais enviadas pelo formulário de login.
    const { usuario, senha } = req.body ?? {};

    // Valida os tipos, tamanhos e preenchimento das credenciais.
    if (
        typeof usuario !== 'string' ||
        typeof senha !== 'string' ||
        !usuario.trim() ||
        !senha ||
        Buffer.byteLength(senha) > 72 ||
        usuario.length > 120
    ) {
        return res.status(400).json({
            erro: 'Credenciais inválidas.'
        });
    }

    // Identifica o endereço IP e registra o horário atual.
    const chave = req.ip ?? 'local';
    const agora = Date.now();

    // Remove controles de tentativas cujo prazo já expirou.
    for (const [k, v] of tentativas) {
        if (v.ate <= agora) tentativas.delete(k);
    }

    // Recupera ou inicia o controle de tentativas por IP.
    // O período de controle corresponde a 15 minutos.
    const t = tentativas.get(chave) ?? {
        n: 0,
        ate: agora + 900000
    };

    // Bloqueia novas tentativas após atingir o limite de 10.
    if (t.n >= 10) {
        return res.status(429).json({
            erro: 'Tente novamente mais tarde.'
        });
    }

    // Incrementa e armazena a quantidade de tentativas.
    t.n++;
    tentativas.set(chave, t);

    try {

        // Consulta os profissionais ativos no PostgreSQL.
        // Permite autenticação por e-mail, COREN ou usuário.
        // A senha informada é comparada com o hash armazenado.
        // Os parâmetros $1 e $2 evitam a concatenação direta de SQL.
        const r = await pool.query(`
            SELECT id, nome, coren, email, usuario, sigla, turno_padrao, categoria, perfil
            FROM enfermeiros
            WHERE ativo
            AND (
                lower(email) = lower($1)
                OR lower(coren) = lower($1)
                OR lower(usuario) = lower($1)
            )
            AND senha_hash = crypt($2, senha_hash)
        `, [usuario.trim(), senha]);

        // Rejeita o login caso não exista exatamente
        // um profissional correspondente às credenciais.
        if (r.rowCount !== 1) {
            return res.status(401).json({
                erro: 'Credenciais inválidas.'
            });
        }

        // Recupera os dados do profissional autenticado.
        const p = r.rows[0];

        // Remove a sessão anterior associada à requisição.
        sessoes.delete(token(req));

        // Remove as sessões que já expiraram.
        for (const [k, v] of sessoes) {
            if (v.exp <= agora) sessoes.delete(k);
        }

        // Gera um token aleatório de autenticação.
        const novo = randomBytes(32).toString('hex');

        // Registra a nova sessão com validade de 8 horas.
        sessoes.set(novo, {
            id: p.id,
            exp: agora + 8 * 3600000
        });

        // Envia o token ao navegador por meio de um cookie seguro.
        res.cookie('pv_sessao', novo, {
            ...cookie,
            maxAge: 8 * 3600000
        });

        // Retorna os dados do profissional sem expor sua senha.
        return res.json(p);

    } catch {

        // Trata falhas de comunicação ou consulta ao banco.
        return res.status(503).json({
            erro: 'Autenticação indisponível.'
        });
    }
}

// ======================================================
// PROTEÇÃO DAS ROTAS DO SISTEMA
// ======================================================

// Middleware responsável por verificar se o profissional
// possui uma sessão válida antes de acessar rotas protegidas.
export async function exigirSessao(
    req: Request,
    res: Response,
    next: NextFunction
) {

    // Recupera a sessão associada ao token da requisição.
    const s = sessoes.get(token(req));

    // Bloqueia o acesso caso a sessão não exista ou esteja expirada.
    if (!s || s.exp <= Date.now()) {
        return res.status(401).json({
            erro: 'Sessão inválida.'
        });
    }

    try {

        // Verifica se o profissional continua ativo no banco.
        // Impede que profissionais desativados utilizem rotas protegidas.
        const r = await pool.query(`
            SELECT id, nome, coren, email, usuario, sigla, turno_padrao, categoria, perfil
            FROM enfermeiros
            WHERE id = $1 AND ativo
        `, [s.id]);

        // Bloqueia o acesso caso o profissional esteja inativo
        // ou não seja encontrado.
        if (!r.rowCount) {
            return res.status(401).json({
                erro: 'Sessão inválida.'
            });
        }

        // Disponibiliza os dados do profissional autenticado
        // para os próximos controladores da aplicação.
        res.locals.profissional = r.rows[0];

        // Autoriza a continuidade da requisição.
        next();

    } catch {

        // Trata falhas durante a validação da sessão.
        return res.status(503).json({
            erro: 'Serviço indisponível.'
        });
    }
}

// ======================================================
// ENCERRAMENTO DA SESSÃO (LOGOUT)
// ======================================================

// Encerra a sessão do profissional autenticado.
export function sair(req: Request, res: Response) {

    // Remove o token da lista de sessões ativas.
    sessoes.delete(token(req));

    // Remove o cookie de autenticação do navegador.
    res.clearCookie('pv_sessao', cookie);

    // Confirma o encerramento da sessão.
    return res.json({ ok: true });
}

// ======================================================
// CADASTRO DE RESPONSÁVEIS
// ======================================================

// Limita tentativas de autorização administrativa por usuário e IP.
const tentativasTI = new Map<string, { n: number; ate: number }>();

// Cadastro administrativo, sem substituir a sessão atual.
export async function cadastrar(req: Request, res: Response) {
    const autor = res.locals.profissional;
    if (!autor || !['admin', 'enfermeiro_chefe'].includes(autor.perfil)) {
        return res.status(403).json({ erro: 'Cadastro não autorizado.' });
    }


    // Recebe os dados enviados pelo formulário de cadastro.
    const {
        nome,
        coren,
        email,
        usuario,
        sigla,
        senha,
        turno,
        categoria, perfil, usuarioTI, senhaTI
    } = req.body ?? {};

    // Valida os campos obrigatórios, tipos e limites de caracteres.
    // Também verifica e-mail, senha, usuário, iniciais,
    // turno de atuação e categoria profissional.
    if (
        typeof nome !== 'string' ||
        !nome.trim() ||
        nome.trim().length > 100 ||
        typeof coren !== 'string' ||
        !coren.trim() ||
        coren.trim().length > 30 ||
        typeof email !== 'string' ||
        email.length > 120 ||
        !/^\S+@[^\s@]+\.[^\s@]+$/.test(email) ||
        typeof senha !== 'string' ||
        senha.length < 8 ||
        Buffer.byteLength(senha) > 72 ||
        typeof usuario !== 'string' ||
        (usuario !== '' && !/^[a-zA-Z0-9._-]{2,60}$/.test(usuario)) ||
        typeof sigla !== 'string' ||
        !/^\p{L}{1,3}$/u.test(sigla) ||
        ![
            'Plantão Diurno (07:00 - 19:00)',
            'Plantão Noturno (19:00 - 07:00)'
        ].includes(turno) ||
        ![
            'Enfermeiro(a)',
            'Técnico(a) de Enfermagem'
        ].includes(categoria)
    ) {
        return res.status(400).json({
            erro: 'Confira os campos do cadastro e use senha de pelo menos 8 caracteres.'
        });
    }

    // Impede elevação de privilégios e mantém categoria e perfil coerentes.
    if (!['enfermeiro', 'tecnico', 'enfermeiro_chefe'].includes(perfil) ||
        (perfil === 'enfermeiro_chefe' && autor.perfil !== 'admin') ||
        (perfil === 'tecnico' ? categoria !== 'Técnico(a) de Enfermagem' : categoria !== 'Enfermeiro(a)')) {
        return res.status(403).json({ erro: 'Perfil de cadastro não permitido.' });
    }
    if (typeof usuarioTI !== 'string' || !usuarioTI.trim() || usuarioTI.length > 120 ||
        typeof senhaTI !== 'string' || !senhaTI || Buffer.byteLength(senhaTI) > 72) {
        return res.status(400).json({ erro: 'Autorização da TI obrigatória.' });
    }

    const agora = Date.now();
    for (const [k, v] of tentativasTI) {
        if (v.ate <= agora) tentativasTI.delete(k);
    }
    const chaves = [`autor:${autor.id}`, `ip:${req.ip ?? 'local'}`, `ti:${usuarioTI.trim().toLowerCase()}`];
    if (chaves.some(k => (tentativasTI.get(k)?.n ?? 0) >= 5)) {
        return res.status(429).json({ erro: 'Tente novamente mais tarde.' });
    }
    // Reserva tentativas para proteger contra requisições simultâneas.
    const reservas = chaves.map(k => {
        const t = tentativasTI.get(k) ?? { n: 0, ate: agora + 900000 };
        t.n++;
        tentativasTI.set(k, t);
        return { k, t };
    });

    // Libera tentativas sem falha de autorização.
    const liberarTentativa = (): void => {
        for (const { k, t } of reservas) {
            if (tentativasTI.get(k) !== t) continue;
            t.n = Math.max(0, t.n - 1);
            if (t.n === 0) tentativasTI.delete(k);
        }
    };

    try {
        // Valida a credencial individual de um administrador ativo e registra
        // o cadastro e a autorização em uma única instrução SQL.
        const r = await pool.query(`
            WITH ti AS (
                SELECT id FROM enfermeiros
                WHERE ativo AND perfil = 'admin'
                  AND lower(usuario) = lower($10)
                  AND senha_hash = crypt($11, senha_hash)
                FOR SHARE
            ), autor AS (
                SELECT id FROM enfermeiros
                WHERE id = $12 AND ativo
                  AND (perfil = 'admin' OR (perfil = 'enfermeiro_chefe' AND $9 <> 'enfermeiro_chefe'))
                FOR SHARE
            )
            INSERT INTO enfermeiros (
                nome, coren, email, usuario, sigla, turno_padrao,
                categoria, senha_hash, perfil, cadastrado_por,
                autorizado_por, autorizado_em
            )
            SELECT $1, $2, $3, $4, $5, $6, $7,
                crypt($8, gen_salt('bf', 10)), $9, autor.id, ti.id, CURRENT_TIMESTAMP
            FROM ti CROSS JOIN autor
            RETURNING id, nome, coren, email, usuario, sigla, turno_padrao, categoria, perfil
        `, [
            nome.trim(), coren.trim(), email.trim().toLowerCase(),
            usuario.trim() || null, sigla.toUpperCase(), turno, categoria,
            senha, perfil, usuarioTI.trim(), senhaTI, autor.id
        ]);

        if (r.rowCount !== 1) {
            return res.status(403).json({ erro: 'Autorização administrativa inválida.' });
        }

        liberarTentativa();

        // Não cria sessão para o novo profissional.
        return res.status(201).json(r.rows[0]);

    } catch (e) {
        liberarTentativa();

        // ==================================================
        //  TRATAMENTO DE DUPLICIDADE DO COREN
        // ==================================================

        // Recupera o código do erro e o nome da restrição
        // responsável pela falha no PostgreSQL.
        const erro = e as {
            code?: string;
            constraint?: string;
        };

        // O código 23505 representa uma violação de unicidade.
        if (erro.code === '23505') {

            // Identifica a restrição criada pela migração 005.
            // Impede números de COREN repetidos entre profissionais
            // ativos, independentemente da UF e da formatação.
            if (
                erro.constraint === 'enfermeiros_coren_numero_unico'
            ) {
                return res.status(409).json({
                    erro: 'O número do COREN informado já está cadastrado, independentemente da UF.'
                });
            }

            // Trata as demais violações de unicidade,
            // como COREN completo, e-mail ou usuário duplicado.
            return res.status(409).json({
                erro: 'COREN, e-mail ou usuário já cadastrado.'
            });
        }

        // Trata outras falhas durante o cadastro,
        // sem expor informações internas do banco.
        return res.status(503).json({
            erro: 'Cadastro indisponível.'
        });
    }
}

// Controle de acesso por perfil de usuário.
export function exigirPerfil(...perfis: string[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        const profissional = res.locals.profissional;

        if (!profissional) {
            return res.status(401).json({ erro: 'Sessão inválida.' });
        }

        if (!perfis.includes(profissional.perfil)) {
            return res.status(403).json({
                erro: 'Você não possui permissão para esta operação.'
            });
        }

        next();
    };
}

// Lista profissionais ativos disponíveis para delegação.
export async function listarProfissionais(
    _req: Request,
    res: Response
) {
    try {
        const resultado = await pool.query(`
            SELECT id, nome, categoria, perfil, turno_padrao
            FROM enfermeiros
            WHERE ativo = TRUE
            AND perfil IN ('enfermeiro', 'tecnico')
            ORDER BY nome
        `);

        return res.json(resultado.rows);
    } catch {
        return res.status(503).json({
            erro: 'Falha ao consultar profissionais.'
        });
    }
}