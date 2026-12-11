# Revisão técnica — etapa de integração

Cópia intermediária, não homologada. Original ZIP preservado.

- Controller: removido comentário solto e imports duplicados; consulta correta, filtros parametrizados, atraso e alias de responsável.
- Servidor: prefixo /api nas alas; router sem import não utilizado.
- Front-end: prioridades alinhadas, ID real obrigatório, reconexão, origem da API e persistência de campos adicionais no banco; JS recompilado.
- Banco: migração 001 adiciona data, paciente e tipo sem apagar registros. Registros antigos sem data continuam com interpretação de hoje; revisar histórico antes de uso real. Seed somente para banco vazio de teste; removido UPDATE redundante.

## Instalação e teste
1. npm ci (dependências do lockfile; não incluídas no ZIP).
2. Configure .env a partir de .env.example.
3. Banco existente: faça backup e execute database/migrations/001_campos_tarefa.sql. Não execute schema.sql sobre banco existente: contém DROP TABLE.
4. Banco novo de teste: schema.sql e seed.sql.
5. npm run build; npm run dev.
6. Teste GET /api/alas, GET /api/tarefas?ala_id=1&concluida=false, POST e PATCH, recarregamento e alertas.

## Validação realizada
TypeScript 5.8.3 global: front-end e back-end sem erros. Quatro testes de controller com pool simulado: listagem filtrada, criação, conclusão e rejeição de campos ausentes. Compilador 7.0.2 do ZIP era binário Windows; não executável neste Linux. Não houve teste com PostgreSQL real nem navegador.

## Pendências
Autenticação atual é demonstração insegura (senhas locais, reset sem identidade); não utilizar dados reais. Desfecho por recuperação/óbito exige identificação de internação, registro de responsável, data e histórico; não implementado nesta etapa. Não marcar tarefas não realizadas como concluídas. Validar fuso horário e registros legados. Dados extras anteriormente mantidos no navegador não são migrados automaticamente. Prioridade legada crítica/urgente é apresentada como alta, conforme valores aceitos pelo banco. Não publicar como versão hospitalar final.

## Segunda revisão
- Autenticação: cookie HttpOnly, SameSite Strict, sessão em memória, consulta parametrizada ao hash PostgreSQL e limite de tentativas. Cadastro público e redefinição local desativados; gestão administrativa pendente.
- Desfecho: migração 002, internações com ID explícito, transação de encerramento, autoria e horário, preservação das tarefas, exclusão dos indicadores ativos.
- Front-end: mesma origem da API, sem fallback automático para dados fictícios, botões de desfecho na tela Pacientes, campo de vínculo por ID.
- Compilação estática realizada com TypeScript disponível no ambiente; PostgreSQL e navegador não disponíveis para teste integrado. Dependências originais preservadas; npm ci não verificado.


## Correções de homologação
- Restaurado formulário original de cadastro e endpoint POST /api/cadastro, com hash pgcrypto, sessão e validação de duplicidade. Campos adicionais: e-mail e categoria, exigidos pelo banco; senha mínima de oito caracteres. Cadastro público apenas para ambiente de teste.
- Migração 003 aditiva: usuário, sigla, turno padrão e índices únicos. Não altera senhas existentes.
- Seletor de ala preserva seleção durante atualização automática; alas carregadas independentemente das tarefas; mensagens da API exibidas no formulário.
- Compilação backend e frontend realizada com TypeScript disponível no ambiente (5.x); não foi executada conexão ao banco local do usuário nem homologação no navegador.
- .env preservado byte a byte; não publicar este ZIP. node_modules e .git excluídos.

========================================================================

## Correções realizadas durante a homologação final

**Projeto:** Ponto Vital — EnfermagemFlow  
**Data:** 08/12/2026  
**Ambiente:** Desenvolvimento e homologação.

### BUG-001 — Cadastro de responsável

- **Problema:** indisponibilidade do formulário original de cadastro.
- **Correção:** restauração do formulário, integração com a API, armazenamento seguro da senha por hash e validação de campos obrigatórios.
- **Banco de dados:** migração `003_cadastro_responsavel.sql`.
- **Resultado:** cadastro e autenticação funcionalmente validados.
- **Status:** corrigido.

### BUG-002 — Salvamento de tarefas e seleção de unidade

- **Problema:** inconsistências no registro de tarefas e na seleção da unidade durante as atualizações do painel.
- **Correção:** integração com a API, persistência no PostgreSQL e preservação da unidade selecionada.
- **Resultado:** registros, filtros e atualização dos indicadores validados.
- **Status:** corrigido.

### BUG-003 — Normalização dos registros

- **Problema:** registros antigos apresentavam o número do leito e o nome do paciente armazenados no mesmo campo.
- **Correção:** separação dos dados nas tabelas `internacoes` e `tarefas_cuidado`.
- **Banco de dados:** migração `004_normalizacao_registros.sql`.
- **Resultado:** identificação correta dos leitos e pacientes, preservando os registros existentes.
- **Status:** corrigido.

### BUG-004 — Duplicidade numérica do COREN

- **Problema:** possibilidade de cadastrar profissionais ativos com o mesmo número de COREN utilizando UFs diferentes.
- **Correção:** criação de índice único numérico e tratamento específico da violação de unicidade no back-end.
- **Banco de dados:** migração `005_validacao_coren.sql`.
- **Restrição:** `enfermeiros_coren_numero_unico`.
- **Retorno da API:** HTTP 409 em caso de duplicidade.
- **Resultado:** restrição de unicidade implementada para profissionais ativos.
- **Status:** corrigido conforme a regra interna estabelecida.

### Parecer técnico

As correções foram realizadas preservando a estrutura do projeto, a identidade visual e o histórico dos registros.

A homologação funcional foi concluída com nove cenários aprovados no ambiente de testes.

A validação do COREN corresponde a uma regra interna de unicidade, não a uma consulta oficial ao conselho profissional.

O sistema permanece destinado ao ambiente acadêmico, não estando homologado para utilização hospitalar em produção.

---

## Terceira revisão — Segurança e controle de acesso

**Projeto:** Ponto Vital — EnfermagemFlow
**Data:** 09/12/2026
**Ambiente:** Desenvolvimento e homologação acadêmica.
**Banco de testes:** ponto_vital_seguranca.

### 1. Controle de acesso por perfil

Implementação de quatro perfis de acesso:

- ADM/TI: acesso integral às funcionalidades existentes, sem restrições por perfil.
- Enfermeiro-chefe: cadastro autorizado, criação de tarefas,
  delegação, supervisão e registro de desfechos.
- Enfermeiro: visualização e conclusão das próprias atividades.
- Técnico de enfermagem: visualização e conclusão das próprias
  atividades.

As permissões são controladas no front-end e no back-end.

### 2. RF05 — Autorização administrativa

- Remoção do cadastro público da tela de login.
- Cadastro de profissionais em área autenticada.
- Autorização obrigatória mediante credenciais do TI.
- Criação de enfermeiro-chefe restrita ao ADM/TI.
- Validação das credenciais administrativas por hash.
- Limitação de cinco tentativas em quinze minutos.
- Registro do responsável pelo cadastro e pela autorização.
- Preservação das restrições de unicidade existentes.
- Cadastro autorizado sem troca da sessão atual.

**Referência:** Issue #25 — US09.

### 3. Delegação de atividades

- Criação de tarefas permitida ao ADM/TI e ao enfermeiro-chefe.
- Delegação individual para profissionais ativos.
- Organização dos profissionais por categoria e turno.
- Visualização restrita às atividades delegadas para
  enfermeiros e técnicos.
- Registro do responsável e horário da delegação.
- Registro do responsável e horário da conclusão.
- ADM/TI com acesso integral às funcionalidades assistenciais, incluindo criação, delegação, conclusão de tarefas e registro de desfechos.

### 4. Melhorias na interface

- Preservação da identidade visual original.
- Cadastro profissional integrado ao menu interno.
- Configurações restritas ao ADM/TI.
- Botão de ocultação de tarefas concluídas disponível
  ao ADM/TI e ao enfermeiro-chefe.
- Ocultação sem exclusão de registros ou alteração
  dos indicadores.
- Botões de alta e óbito disponíveis ao ADM/TI e ao enfermeiro-chefe.

### 5. Banco de dados

**Migração:** 006_controle_acesso.sql.

Alterações aditivas:

- Inclusão dos perfis de acesso.
- Suporte ao cadastro administrativo do TI.
- Restrições de integridade por categoria profissional.
- Auditoria de cadastro e autorização.
- Auditoria de delegação e conclusão.
- Índice para consulta das atividades delegadas.

A migração foi executada em banco isolado de testes,
preservando o banco original e suas credenciais.

### 6. Segurança da API

- Validação obrigatória de sessão nas rotas protegidas.
- Controle de permissões por perfil.
- Restrição de tarefas por profissional delegado para enfermeiros e técnicos, com acesso integral do ADM/TI.
- Validação de profissionais ativos.
- Consultas SQL parametrizadas.
- Limitação de tentativas de autorização administrativa.
- Preservação do controle de sessão e logout.
- Remoção do bloqueio por ambiente do cadastro autorizado,
  mantendo as exigências de autenticação e autorização.

### 7. Validações realizadas

| Validação | Resultado |
|---|---|
| Compilação do back-end | Aprovado |
| Compilação do front-end | Aprovado |
| API sem sessão autenticada | HTTP 401 confirmado |
| Restrição visual por perfil | Validada |
| Cadastro com autorização do TI | Aprovado |
| Bloqueio por excesso de tentativas | HTTP 429 confirmado |
| Auditoria de seis cadastros no PostgreSQL | Aprovado |
| Delegação individual | Aprovado |
| Conclusão pelo profissional delegado | Aprovado |
| Ocultação de tarefas concluídas | Aprovado |
| Registro de alta por recuperação | Aprovado |
| Registro de óbito | Aprovado |
| Persistência e autoria dos desfechos | Aprovado |

### 8. Homologação complementar e limitações

| Teste | Validação | Resultado |
|---|---|---|
| PEND-01 | Permissões da API nos quatro perfis — 23 verificações originais; acesso integral do ADM/TI validado funcionalmente pelo responsável técnico | Aprovado |
| PEND-02 | Bloqueio de autorizações inválidas — HTTP 429 | Aprovado |
| PEND-03 | Liberação após expiração do bloqueio | Aprovado |
| PEND-04 | Expiração da sessão por simulação controlada | Aprovado |
| PEND-05 | HTTPS e cookie seguro em modo de produção via túnel privado | Aprovado |
| PEND-06 | Acesso direto às telas restritas — oito verificações | Aprovado |
| PEND-07 | Auditoria de delegação e conclusão no PostgreSQL | Aprovado |

**Resultado: 7 de 7 testes complementares aprovados — 100%.**

Não existem testes pendentes no escopo complementar definido.

**Limitações do ambiente acadêmico:**

- Sessões e limites de tentativas armazenados em memória.
- Configuração local de turno sem persistência no banco.
- Limitações nos vínculos e registros assistenciais legados.
- Recuperação de senha permanece administrativa.

### 9. Regra de delegação clínica

Por decisão de escopo acadêmico, a distribuição das
atividades é permitida ao ADM/TI e ao
enfermeiro-chefe.

O sistema não valida automaticamente a competência
clínica por procedimento ou nível de complexidade.

Uma eventual implantação hospitalar exigiria validação
dessas regras por profissionais habilitados.

### 10. Parecer técnico

As melhorias de segurança foram implementadas preservando
a estrutura, a identidade visual e o histórico do projeto.

Os testes funcionais e complementares foram aprovados,
com sete de sete cenários complementares concluídos,
sem testes pendentes no escopo acadêmico definido.

A homologação original de 08/12/2026 permanece preservada,
com nove cenários aprovados.

A nova revisão não representa certificação de segurança
ou autorização para utilização hospitalar real.

O projeto permanece destinado exclusivamente à
finalidade acadêmica.
