## Testando a aplicação

Acesse: https://pontovital.vercel.app

Todos os dados são **fictícios**, e o ambiente é uma demonstração acadêmica.
No campo de login, use o **usuário** abaixo (também funciona com o e-mail).

| Cargo | Usuário | Senha | O que pode fazer |
|---|---|---|---|
| Administrador | `demo.admin` | `DemoAdmin@2026` | Tudo: ver todas as tarefas, criar, delegar, encerrar internações e cadastrar profissionais |
| Enfermeiro(a)-Chefe | `demo.chefe` | `DemoChefe@2026` | Ver todas as tarefas, criar, delegar, encerrar internações e cadastrar profissionais |
| Enfermeiro(a) | `demo.enfermeiro` | `DemoEnf@2026` | Ver e dar baixa nas tarefas delegadas a ele |
| Técnico(a) de Enfermagem | `demo.tecnico` | `DemoTec@2026` | Ver e dar baixa nas tarefas delegadas a ele |



# Ponto Vital — EnfermagemFlow

**Projeto 05 | Bootcamp SoulCode | 2026**

**Status: Versão original homologada para entrega acadêmica — 08/12/2026. Atualização de segurança de 09/12/2026 homologada no ambiente acadêmico.**

## 1. Sobre o projeto

O Ponto Vital é um sistema web para gestão assistencial por leito durante os turnos de enfermagem, permitindo o acompanhamento de medicações, curativos, sinais vitais e demais procedimentos.

O sistema tem como objetivo facilitar a organização das tarefas, acompanhar o percentual de conclusão do plantão e identificar automaticamente procedimentos em atraso.

## 2. Funcionalidades

| Requisito | Descrição |
|---|---|
| RF01 | Cadastro de tarefas por leito, procedimento, horário limite e prioridade. |
| RF02 | Conclusão de tarefas e atualização do progresso do plantão. |
| RF03 | Identificação automática de tarefas em atraso. |
| RF04 | Filtragem de tarefas por ala hospitalar ou situação de conclusão. |
| RF05 | Cadastro administrativo mediante autorização individual do TI (US09). |
| RF06 | Controle de acesso por perfil. |
| RF07 | Delegação individual de atividades assistenciais. |

### 2.1. Funcionalidades complementares

- Autenticação de profissionais de enfermagem.
- Cadastro interno de profissionais mediante autorização do TI, em todos os ambientes.
- Controle de acesso por perfil e delegação individual de atividades.
- Controle de sessão e logout.
- Gerenciamento de pacientes e internações.
- Registro de alta por recuperação ou óbito.
- Preservação do histórico assistencial.
- Indicadores de acompanhamento do plantão.
- Persistência dos registros no PostgreSQL.
- Controle de unicidade do COREN.

## 3. Tecnologias utilizadas

### Front-end

- HTML5
- CSS3
- TypeScript
- JavaScript
- Fetch API

### Back-end

- Node.js
- Express
- TypeScript
- dotenv

### Banco de dados

- PostgreSQL
- pg (node-postgres)
- pgcrypto
- SQL

### Controle de versão

- Git
- GitHub

## 4. Arquitetura do sistema

O Ponto Vital utiliza uma arquitetura em camadas, organizada para facilitar a manutenção, a integração e a separação de responsabilidades.

### 4.1. Camada de apresentação — Front-end

Localizada na pasta `public/`, é responsável pela interface do sistema, interação com o usuário, apresentação dos indicadores assistenciais e comunicação com a API através da Fetch API.

### 4.2. Servidor da aplicação

O arquivo `src/server.ts` inicializa o servidor Express, configura os middlewares, disponibiliza os arquivos estáticos do front-end e registra os endpoints da API REST.

### 4.3. Camada de rotas

Localizada em `src/routers/`, direciona as requisições HTTP aos controladores responsáveis.

- `alasRotas.ts`: rotas relacionadas às alas hospitalares.
- `tarefasRotas.ts`: rotas relacionadas às tarefas assistenciais e ao encerramento de internações.

As rotas de autenticação são registradas diretamente em `server.ts`.

### 4.4. Camada de controladores

Localizada em `src/controllers/`, é responsável pelo processamento das requisições, validações, operações no banco de dados e respostas da API.

- `alasControlador.ts`
- `tarefasControlador.ts`
- `autenticacaoControlador.ts`

### 4.5. Modelos de domínio

Localizados em `src/models/`, representam conceitos do sistema utilizando programação orientada a objetos.

- `TarefaEnfermagem.ts`
- `EscalaPlantao.ts`

### 4.6. Camada de acesso ao banco de dados

O arquivo `src/config/db.ts` centraliza a conexão com PostgreSQL utilizando `pg.Pool`.

A configuração é obtida pela variável de ambiente `DATABASE_URL`, mantendo as credenciais separadas do código-fonte.

O acesso ao banco utiliza consultas SQL, sem utilização de ORM.

### 4.7. Autenticação e controle de sessão

O sistema utiliza autenticação de profissionais, senhas armazenadas por hash e controle de sessão no servidor.

As rotas protegidas utilizam `exigirSessao` para validar a sessão e `exigirPerfil` nas operações restritas. O cadastro não substitui a sessão do responsável.

### 4.8. Fluxo de comunicação

Fluxo simplificado das requisições protegidas:

Front-end → Servidor Express → Validação de sessão e perfil → Rotas e controladores → Conexão centralizada → PostgreSQL.

As respostas da API retornam ao front-end em formato JSON, permitindo a atualização das informações e dos indicadores assistenciais.

## 5. Estrutura do projeto

- `database/`: scripts SQL para criação, alimentação e atualização do banco de dados.
- `database/migrations/`: migrações e correções da estrutura relacional.
- `src/config/`: configuração centralizada da conexão com PostgreSQL.
- `src/models/`: classes de programação orientada a objetos.
- `src/controllers/`: controladores e consultas SQL.
- `src/routers/`: rotas da API Express.
- `src/server.ts`: servidor principal da aplicação.
- `src/teste-db.ts`: teste isolado de conexão com PostgreSQL.
- `public/`: interface web do sistema.
- `dist/`: arquivos gerados pela compilação do TypeScript.
- `package.json`: dependências e scripts do projeto.
- `package-lock.json`: controle das versões das dependências.
- `tsconfig.json`: configuração do TypeScript.
- `README.md`: documentação técnica.
- `REVISAO.md`: histórico de revisões e correções.
- `HOMOLOGACAO.md`: relatório de testes e evidências.

### 5.1. Arquivos de configuração

- `.env`: configuração local das variáveis de ambiente, de uso individual.
- `.env.example`: modelo de configuração sem credenciais reais, a ser disponibilizado no repositório.
- `.gitignore`: arquivo que deve impedir o rastreamento de credenciais e arquivos desnecessários.

O arquivo `.env` não deve ser publicado no GitHub.

## 6. Programação orientada a objetos

### 6.1. TarefaEnfermagem

Classe responsável pela representação das tarefas assistenciais.

Responsabilidades do modelo:

- Representar os dados de uma tarefa.
- Registrar sua conclusão.
- Verificar se uma tarefa pendente ultrapassou seu horário limite.

Métodos previstos no modelo:

- `concluir()`
- `estaAtrasada()`

### 6.2. EscalaPlantao

Classe responsável pela representação da coleção de tarefas e pelo cálculo do percentual de conclusão do plantão.

Os modelos representam as regras de domínio do projeto. As operações de persistência e integração com a API são realizadas pelos controladores e pelas consultas SQL.

## 7. Banco de dados

O Ponto Vital utiliza PostgreSQL como banco de dados relacional, com consultas SQL e conexão centralizada através do `pg.Pool`, sem utilização de ORM.

### 7.1. Tabelas

| Tabela | Responsabilidade |
|---|---|
| `enfermeiros` | Cadastro, identificação, autenticação, perfil e auditoria dos profissionais e administradores TI. |
| `alas_hospitalares` | Armazenamento dos setores hospitalares. |
| `internacoes` | Identificação dos pacientes, leitos, situação da internação e desfechos. |
| `tarefas_cuidado` | Registro dos procedimentos assistenciais, horários, prioridades, responsáveis e conclusão. |

### 7.2. Relacionamentos

- Uma ala hospitalar pode possuir várias internações.
- Uma ala hospitalar pode possuir várias tarefas de cuidado.
- Uma internação pode possuir várias tarefas de cuidado.
- Um profissional pode ser responsável por várias tarefas.
- Um enfermeiro-chefe pode registrar o encerramento de várias internações.
- Cada tarefa pode ser delegada a um profissional, com identificação de quem delegou e de quem concluiu.
- Cadastros administrativos registram o autor e o administrador que autorizou.

Os relacionamentos são estabelecidos por chaves estrangeiras, garantindo a integridade referencial dos vínculos existentes.

### 7.3. Regras de integridade

- Identificadores únicos gerados automaticamente.
- Unicidade de e-mail, usuário e COREN, conforme as restrições aplicáveis.
- Unicidade numérica do COREN entre profissionais ativos.
- Senhas armazenadas por hash utilizando a extensão `pgcrypto`.
- Controle de profissionais ativos e inativos.
- Prioridades permitidas: Baixa, Normal, Média e Alta.
- Registro da data e do profissional responsável pelo encerramento de internações.
- Preservação das tarefas históricas após o encerramento de internações.
- Exclusão das internações encerradas dos indicadores ativos.

### 7.4. Scripts SQL

| Arquivo | Finalidade |
|---|---|
| `schema.sql` | Criação da estrutura inicial do banco. |
| `seed.sql` | Inserção dos dados iniciais de demonstração. |

Os scripts estão localizados no diretório `database/`.

### 7.5. Migrações

As migrações estão localizadas em `database/migrations/`.

| Migração | Finalidade |
|---|---|
| `001_campos_tarefa.sql` | Inclusão dos campos de data, paciente e tipo de procedimento. |
| `002_desfecho.sql` | Criação da tabela de internações, vínculos com tarefas e controle de desfechos. |
| `003_cadastro_responsavel.sql` | Inclusão de usuário, sigla, turno padrão e índices de unicidade. |
| `004_normalizacao_registros.sql` | Padronização dos campos de leito e paciente nos registros existentes. |
| `005_validacao_coren.sql` | Unicidade numérica do COREN entre profissionais ativos, independentemente da UF e dos caracteres não numéricos. |
| `006_controle_acesso.sql` | Perfis de acesso, auditoria de cadastro, delegação e conclusão de tarefas. |

### 7.6. Ordem de execução em banco novo

1. `database/schema.sql`
2. `database/seed.sql`
3. `database/migrations/001_campos_tarefa.sql`
4. `database/migrations/002_desfecho.sql`
5. `database/migrations/003_cadastro_responsavel.sql`
6. `database/migrations/004_normalizacao_registros.sql`
7. `database/migrations/005_validacao_coren.sql`
8. `database/migrations/006_controle_acesso.sql`

A extensão `pgcrypto` deve estar disponível no PostgreSQL.

A migração 006 atribui perfis iniciais de enfermeiro ou técnico aos registros existentes. A criação inicial de uma conta TI e a designação de enfermeiros-chefes exigem provisionamento administrativo autorizado no banco, com senha armazenada por hash bcrypt, sem credenciais fixas no código. A migração não cria automaticamente uma conta TI nem delega tarefas antigas.

### 7.7. Atualização de banco existente

Realizar backup antes de qualquer atualização e executar somente as migrações pendentes, respeitando a ordem numérica.

Não executar novamente `schema.sql` ou `seed.sql` em um banco que contenha registros que devam ser preservados.

Antes da migração 005, verificar a existência de números de COREN duplicados entre profissionais ativos.

A desativação de registros duplicados deve ser realizada somente após análise e autorização, preservando o histórico existente.

### 7.8. Segurança e persistência

As credenciais de conexão são mantidas em variáveis de ambiente, através do arquivo `.env`, que não deve ser publicado no repositório.

A persistência dos registros, a conclusão das tarefas, os desfechos das internações e a recuperação dos dados após reiniciar o servidor foram validadas durante a homologação funcional de 08/12/2026.

Os dados utilizados são destinados exclusivamente à demonstração e aos testes acadêmicos.

### 7.9. Limitações da validação do COREN

A migração 005 estabelece uma regra interna de unicidade numérica entre profissionais ativos.

Essa restrição não representa uma validação oficial junto ao Conselho Regional de Enfermagem e não realiza a normalização de zeros à esquerda.

## 8. Endpoints da API

O Ponto Vital disponibiliza uma API REST desenvolvida com Express e TypeScript, utilizando JSON para comunicação entre o front-end e o back-end.

**URL base:** `http://localhost:3000/api`

### 8.1. Rotas públicas

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/status` | Verificar a disponibilidade do servidor. |
| POST | `/api/login` | Autenticar o profissional e iniciar uma sessão. |
| POST | `/api/logout` | Encerrar a sessão e remover o cookie de autenticação. |

### 8.2. Rotas protegidas

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/sessao` | Consultar os dados do profissional autenticado. |
| GET | `/api/alas` | Listar as alas hospitalares. |
| GET | `/api/tarefas` | Listar tarefas conforme o perfil e a delegação. |
| POST | `/api/cadastro` | Cadastro interno por ADM/TI ou chefe, com autorização do TI. |
| GET | `/api/profissionais` | Listar profissionais ativos disponíveis para delegação (ADM/TI ou chefe). |
| PATCH | `/api/tarefas/:id/delegar` | Delegar tarefa pendente (ADM/TI ou chefe). |
| POST | `/api/tarefas` | Cadastrar uma tarefa assistencial (ADM/TI ou chefe). |
| PATCH | `/api/tarefas/:id/concluir` | Concluir qualquer tarefa pendente pelo ADM/TI ou tarefa própria delegada pelo enfermeiro ou técnico. |
| PATCH | `/api/internacoes/:id/desfecho` | Registrar alta por recuperação ou óbito (ADM/TI ou chefe). |

### 8.3. Autenticação

O endpoint `POST /api/login` recebe os campos `usuario` e `senha`.

A autenticação permite utilizar e-mail, COREN ou nome de usuário cadastrado.

Após a validação das credenciais, o servidor cria uma sessão com validade de oito horas e disponibiliza o cookie `pv_sessao`.

As rotas protegidas utilizam o middleware `exigirSessao`, responsável por verificar a validade da sessão e a situação ativa do profissional.

As sessões são armazenadas em memória e invalidadas após o reinício do servidor.

### 8.4. Cadastro de profissionais

O endpoint `POST /api/cadastro` recebe os seguintes campos:

- `nome`
- `coren`
- `email`
- `usuario`
- `sigla`
- `senha`
- `turno`
- `categoria`
- `perfil`
- `usuarioTI`
- `senhaTI`

O campo `usuario` pode ser enviado como uma string vazia quando não informado.

A senha deve possuir pelo menos oito caracteres, respeitando o limite de 72 bytes.

O cadastro verifica as restrições de unicidade do COREN, e-mail e usuário.

O cadastro público é bloqueado em todos os ambientes. O cadastro interno exige sessão de ADM/TI ou enfermeiro-chefe e credenciais válidas de um administrador ativo. Somente ADM/TI pode cadastrar outro enfermeiro-chefe. O cadastro interno está habilitado no código também em produção, sem homologação de implantação real.

A autorização e a inserção ocorrem em uma única instrução SQL. São registrados `cadastrado_por`, `autorizado_por` e `autorizado_em`. Cinco falhas de autorização em uma janela de quinze minutos bloqueiam novas tentativas por autor, IP ou usuário TI; autorizações bem-sucedidas liberam a reserva do contador. O contador é mantido em memória.

A recuperação de senha permanece administrativa.

### 8.5. Cadastro de tarefas

O endpoint `POST /api/tarefas` recebe os seguintes campos obrigatórios:

| Campo | Descrição |
|---|---|
| `leito` | Identificação do leito. |
| `descricao` | Descrição do cuidado assistencial. |
| `horario_limite` | Horário no formato HH:MM. |
| `ala_id` | Identificador da ala hospitalar. |
| `prioridade` | Baixa, Normal, Média ou Alta. |
| `responsavel` | Identificação textual do responsável (campo exigido; o servidor utiliza o nome do profissional delegado). |
| `delegado_para` | ID de enfermeiro ou técnico ativo. |

Campos adicionais:

| Campo | Descrição |
|---|---|
| `paciente` | Nome do paciente. |
| `data` | Data no formato AAAA-MM-DD. |
| `tipo` | medicacao, curativo ou sinais. |
| `internacao_id` | Identificador de uma internação existente. |

Quando não informado, o campo `internacao_id` permite a criação de uma nova internação.

Para acrescentar um cuidado a uma internação existente, informar seu identificador e manter os dados correspondentes de ala, leito e paciente.

O identificador do profissional responsável pelo registro é obtido da sessão autenticada.

### 8.6. Filtros de tarefas

O endpoint `GET /api/tarefas` aceita parâmetros opcionais de consulta.

| Exemplo | Finalidade |
|---|---|
| `/api/tarefas` | Listar tarefas acessíveis ao perfil autenticado. |
| `/api/tarefas?ala_id=1` | Filtrar pela ala de ID 1. |
| `/api/tarefas?concluida=true` | Listar tarefas concluídas. |
| `/api/tarefas?concluida=false` | Listar tarefas pendentes. |
| `/api/tarefas?ala_id=1&concluida=false` | Combinar filtros. |

A API também retorna o campo calculado `atrasada`, considerando o horário limite, a conclusão da tarefa e a situação da internação.

A interface utiliza essas informações para apresentar os indicadores e os filtros de status assistencial.

### 8.7. Conclusão de tarefas

O endpoint `PATCH /api/tarefas/:id/concluir` atualiza o campo `concluida` para `true`.

A operação é permitida ao ADM/TI, independentemente do profissional delegado, e ao enfermeiro ou técnico delegado, para tarefas pendentes vinculadas a internações em situação Internado ou Em Alta. Registra `concluido_por` e `concluido_em`.

### 8.8. Encerramento de internações

O endpoint `PATCH /api/internacoes/:id/desfecho` recebe o campo `status`, permitindo os seguintes valores:

- Alta por recuperação.
- Óbito.

A operação é permitida ao ADM/TI e ao enfermeiro-chefe e registra a data, o horário e o profissional autenticado responsável pelo encerramento.

As tarefas vinculadas são preservadas, sem marcar automaticamente os cuidados pendentes como concluídos.

As internações encerradas deixam de integrar os indicadores ativos do plantão.

Não existe reversão de desfecho pela interface nesta versão.

### 8.9. Códigos de resposta HTTP

| Código | Significado |
|---|---|
| 200 | Requisição realizada com sucesso. |
| 201 | Registro criado com sucesso. |
| 400 | Dados ausentes ou inválidos. |
| 401 | Credenciais ou sessão inválida. |
| 403 | Acesso proibido. |
| 404 | Recurso não encontrado. |
| 409 | Conflito de dados ou duplicidade. |
| 429 | Limite de tentativas de autenticação ou autorização atingido. |
| 500 | Erro interno do servidor. |
| 503 | Serviço temporariamente indisponível. |

### 8.10. Segurança da API

- Senhas armazenadas por hash no PostgreSQL.
- Consultas SQL parametrizadas.
- Cookie de sessão com HttpOnly e SameSite Strict.
- Cookie Secure habilitado em ambiente de produção.
- Validação de sessão nas rotas protegidas.
- Verificação da situação ativa do profissional.
- Limitação de dez tentativas de login por IP em quinze minutos.
- Bloqueio de requisições identificadas como cross-site pelo cabeçalho Sec-Fetch-Site.
- Invalidação da sessão após logout.
- Bloqueio do cadastro público em todos os ambientes.
- Controle de perfil no backend e autorização administrativa obrigatória.
- Limite de cinco falhas de autorização TI em quinze minutos.
- Auditoria de cadastro, delegação e conclusão.

Os principais fluxos da API foram validados durante a homologação funcional de 08/12/2026, em ambiente acadêmico.

### 8.11. Matriz de permissões

| Operação | ADM/TI | Chefe | Enfermeiro | Técnico |
|---|---|---|---|---|
| Visualizar tarefas | Todas | Todas | Delegadas | Delegadas |
| Cadastro de enfermeiro ou técnico com autorização TI | Sim | Sim | Não | Não |
| Cadastro de chefe com autorização TI | Sim | Não | Não | Não |
| Criar leito/tarefa e delegar | Sim | Sim | Não | Não |
| Concluir tarefas | Todas as pendentes | Não | Delegadas | Delegadas |
| Registrar desfecho | Sim | Sim | Não | Não |
| Ocultar cartão concluído (apenas visual) | Sim | Sim | Não | Não |
| Configurações | Sim | Não | Não | Não |

Por consenso da equipe, o ADM/TI possui acesso integral às funcionalidades existentes do sistema, sem restrições por perfil, preservando a autenticação, as validações e a auditoria. Os quatro perfis podem navegar pelas telas assistenciais, respeitando o escopo de dados da API. A seleção de profissionais para delegação agrupa enfermeiros e técnicos ativos e apresenta seus turnos, sem restringir a lista a um único turno. A delegação de tarefa pendente utiliza `PATCH /api/tarefas/:id/delegar` com `delegado_para` (ID numérico), registrando `delegado_por` e `delegado_em`. A ocultação de cartões não exclui dados nem altera indicadores e é reiniciada na troca de sessão.

## 9. Instalação e execução

### Pré-requisitos

- Node.js
- NPM
- PostgreSQL
- Git

### 9.1. Clonar o repositório

```bash
git clone https://github.com/EnfermagemFlow/Ponto-Vital.git
cd Ponto-Vital
```

### 9.2. Instalar as dependências

```bash
npm ci
```

O comando utiliza o arquivo `package-lock.json` para instalar as versões registradas das dependências.

### 9.3. Configurar o banco de dados

Para uma instalação nova, crie um banco PostgreSQL:

```sql
CREATE DATABASE ponto_vital;
```

Conecte-se ao banco criado e execute os scripts SQL na seguinte ordem:

1. `database/schema.sql`
2. `database/seed.sql`
3. `database/migrations/001_campos_tarefa.sql`
4. `database/migrations/002_desfecho.sql`
5. `database/migrations/003_cadastro_responsavel.sql`
6. `database/migrations/004_normalizacao_registros.sql`
7. `database/migrations/005_validacao_coren.sql`
8. `database/migrations/006_controle_acesso.sql`

**Atenção:** o arquivo `schema.sql` contém comandos de exclusão de tabelas.

Não executar novamente `schema.sql` ou `seed.sql` em um banco existente que contenha registros que devam ser preservados.

Para atualizar um banco existente, realizar backup e executar somente as migrações pendentes.

### 9.4. Configurar as variáveis de ambiente

Caso ainda não exista um arquivo `.env`, utilize o `.env.example`, quando disponível, como modelo.

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

No Git Bash ou Linux:

```bash
cp .env.example .env
```

Caso o modelo não esteja disponível, crie manualmente o arquivo `.env` em uma instalação nova.

Exemplo de configuração:

```env
DATABASE_URL=postgresql://postgres:SUA_SENHA@localhost:5432/ponto_vital
```

Substitua `SUA_SENHA` pela credencial local correspondente.

Caracteres especiais da senha devem ser codificados adequadamente na URL de conexão.

O arquivo `.env` é individual e não deve ser compartilhado ou enviado ao GitHub.

Caso já exista uma configuração funcional, preserve o arquivo `.env` e as credenciais existentes.

### 9.5. Testar a conexão

```bash
npx tsx src/teste-db.ts
```

Verifique se a conexão com o PostgreSQL foi realizada com sucesso.

### 9.6. Executar em ambiente de desenvolvimento

```bash
npm run dev
```

Acesse pelo navegador:

http://localhost:3000

### 9.7. Compilar e executar a aplicação

```bash
npm run build
npm start
```

Acesse:

http://localhost:3000

O front-end deve ser acessado através do servidor Express, evitando abrir diretamente o arquivo HTML.

### 9.8. Autenticação inicial

Utilize um profissional previamente cadastrado no PostgreSQL ou uma conta de demonstração disponibilizada pelo seed.

As credenciais de demonstração são destinadas exclusivamente aos testes acadêmicos. Para cadastrar profissionais ou delegar atividades, providencie previamente os perfis administrativos autorizados conforme a seção 7.6. O turno inicial é obtido do cadastro, não da tela de login.

## 10. Homologação funcional

**Data:** 08/12/2026

**Ambiente:** desenvolvimento e homologação acadêmica.

**Resultado:** aprovado para entrega acadêmica.

### 10.1. Cenário Regular

Objetivos:

- Cadastrar tarefas em diferentes alas.
- Utilizar horários dentro do prazo.
- Verificar os filtros disponíveis.
- Concluir tarefas.
- Acompanhar a atualização do progresso do plantão.

**Resultado:** aprovado.

### 10.2. Cenário Alerta/Atraso

Objetivos:

- Utilizar tarefas pendentes com horários expirados.
- Verificar a identificação automática de atraso.
- Validar os filtros de tarefas pendentes.
- Confirmar a atualização da interface após a conclusão.

**Resultado:** aprovado.

### 10.3. Resultado dos testes funcionais

| ID | Cenário | Resultado |
|---|---|---|
| TESTE-01 | Autenticação válida | Aprovado |
| TESTE-02 | Autenticação inválida | Aprovado |
| TESTE-03 | Conclusão de tarefas | Aprovado |
| TESTE-04 | Cálculo de porcentagem | Aprovado |
| TESTE-05 | Alertas automáticos de atraso | Aprovado |
| TESTE-06 | Filtros por unidade e status | Aprovado |
| TESTE-07 | Encerramento de internações | Aprovado |
| TESTE-08 | Persistência dos dados | Aprovado |
| TESTE-09 | Logout e controle de sessão | Aprovado |

### 10.4. Indicadores finais da homologação

| Indicador | Resultado |
|---|---|
| Cenários executados | 9 |
| Cenários aprovados | 9 |
| Cenários reprovados | 0 |
| Percentual de aprovação | 100% |

### 10.5. Correções realizadas

| Identificador | Descrição | Status |
|---|---|---|
| BUG-001 | Restauração e integração do cadastro de responsáveis. | Corrigido |
| BUG-002 | Correção do salvamento de tarefas e preservação da unidade selecionada. | Corrigido |
| BUG-003 | Normalização dos campos de leito e paciente. | Corrigido |
| BUG-004 | Controle de duplicidade numérica do COREN entre profissionais ativos. | Corrigido |

O histórico detalhado das correções encontra-se no arquivo `REVISAO.md`.

### 10.6. Parecer técnico

O sistema apresentou funcionamento satisfatório nos nove cenários executados durante a homologação.

Foram validados os principais fluxos de autenticação, cadastro, acompanhamento assistencial, conclusão de tarefas, filtros, alertas, encerramento de internações, persistência e logout.

A homologação funcional não representa uma auditoria completa de segurança, desempenho ou conformidade regulatória.

A expiração de sessão após oito horas foi validada posteriormente por simulação controlada, conforme a seção 10.7, sem espera contínua desse período.

### 10.7. Homologação complementar de segurança — 09/12/2026

Ambiente: clone local isolado e banco `ponto_vital_seguranca`, com dados fictícios. A versão original e suas credenciais foram preservadas.

| Cenário | Resultado |
|---|---|
| Compilação do backend e verificação TypeScript do frontend | Aprovado |
| Acesso sem sessão a tarefas, cadastro e profissionais | Aprovado: três respostas HTTP 401 |
| Seis cadastros válidos em menos de quinze minutos | Aprovado; auditoria confirmada no banco |
| Bloqueio de autorizações inválidas | Aprovado: bloqueio HTTP 429 e liberação após expiração confirmados |
| Delegação, filtro por responsável e conclusão de tarefas | Validação funcional realizada |
| Ocultação de cartões concluídos e configurações por perfil | Validação visual realizada |
| Alta e óbito pelo chefe | Aprovado; persistência e auditoria confirmadas |
| Ausência dos botões de desfecho para enfermeiro e técnico | Confirmada pelo responsável pelos testes |
| Competência clínica automática por procedimento | Fora do escopo acadêmico |

### Resultado dos testes complementares

| Teste | Cenário | Resultado |
|---|---|---|
| PEND-01 | Permissões da API nos quatro perfis — 23 verificações originais; acesso integral do ADM/TI validado funcionalmente pelo responsável técnico | Aprovado |
| PEND-02 | Bloqueio de autorizações inválidas — HTTP 429 | Aprovado |
| PEND-03 | Liberação após expiração do bloqueio | Aprovado |
| PEND-04 | Expiração da sessão de oito horas por simulação controlada | Aprovado |
| PEND-05 | HTTPS e segurança do cookie em modo de produção via túnel privado | Aprovado |
| PEND-06 | Acesso direto às telas restritas — oito verificações | Aprovado |
| PEND-07 | Auditoria de delegação e conclusão no PostgreSQL | Aprovado |

**Resultado: 7 de 7 testes complementares aprovados — 100% no escopo acadêmico definido.**

## 11. Organização do desenvolvimento

O desenvolvimento é realizado de forma colaborativa, utilizando Git e GitHub para controle de versão.

### 11.1. Convenções de branches

- `main`: branch principal.
- `feat/`: desenvolvimento de funcionalidades.
- `fix/`: correção de problemas.
- `docs/`: atualização da documentação.

### 11.2. Processo de integração

As alterações devem ser submetidas através de Pull Requests, permitindo revisão e validação antes da integração à branch principal.

O processo contempla:

- Organização das tarefas.
- Desenvolvimento colaborativo.
- Revisão de código.
- Integração das funcionalidades.
- Correção de bugs.
- Homologação funcional.
- Documentação técnica.

### 11.3. Repositório oficial

https://github.com/EnfermagemFlow/Ponto-Vital

## 12. Status do projeto

- [x] Estrutura inicial do projeto.
- [x] Configuração das dependências.
- [x] Conexão centralizada com PostgreSQL.
- [x] Configuração das variáveis de ambiente.
- [x] Teste isolado de conexão.
- [x] Validação funcional da modelagem relacional.
- [x] Integração das funcionalidades previstas.
- [x] Implementação da autenticação.
- [x] Implementação do controle de sessão.
- [x] Implementação dos desfechos de internações.
- [x] Correção dos quatro bugs registrados.
- [x] Homologação do cenário Regular.
- [x] Homologação do cenário Alerta/Atraso.
- [x] Homologação dos nove cenários funcionais.
- [x] Documentação da arquitetura.
- [x] Documentação do banco de dados e migrações.
- [x] Documentação dos endpoints da API.
- [x] Relatório final de homologação.
- [x] Revisão final de segurança e arquivos para publicação.
- [x] Publicação da versão original homologada no GitHub.
- [x] Implementação local do controle de acesso e autorização administrativa.
- [x] Migração 006 aplicada ao banco isolado de testes.
- [x] Conclusão dos testes complementares de segurança.
- [x] Publicação da atualização de segurança no GitHub.

## 13. Segurança e limitações

O Ponto Vital foi desenvolvido para fins acadêmicos e utiliza dados de demonstração.

Antes de qualquer utilização em um ambiente real, seriam necessárias etapas adicionais, incluindo:

- Auditoria de segurança da aplicação.
- Configuração definitiva de HTTPS para uma eventual implantação real.
- Revisão e testes completos do controle de acesso baseado em funções e permissões já implementado.
- Gestão segura das contas profissionais.
- Processo seguro de recuperação de senha.
- Política de backup e recuperação.
- Revisão dos vínculos e registros legados.
- Testes de desempenho e disponibilidade.
- Validação oficial dos registros profissionais.
- Avaliação de conformidade com a Lei Geral de Proteção de Dados (LGPD).
- Validação das regras assistenciais por profissionais qualificados.

As sessões e os contadores de tentativas armazenados em memória são reiniciados com o servidor. A configuração de turno pelo ADM no menu de perfil é local e não atualiza permanentemente o cadastro.

A delegação é permitida ao ADM/TI e ao enfermeiro-chefe, respeitando as competências profissionais e a supervisão aplicável. O sistema não valida automaticamente a complexidade clínica de cada procedimento.

Registros legados podem apresentar limitações nos dados históricos de encerramento e devem ser revisados antes de qualquer utilização fora do ambiente acadêmico.

Não utilizar dados reais de pacientes ou credenciais de produção nesta versão.

## 14. Finalidade acadêmica

Projeto desenvolvido durante o bootcamp SoulCode, com finalidade educacional, aplicando conhecimentos de:

- Desenvolvimento web.
- Programação orientada a objetos.
- Banco de dados relacional.
- APIs REST.
- Controle de versão.
- Metodologias ágeis.
- Desenvolvimento colaborativo.
- Revisão de código.
- Testes e homologação.
- Documentação técnica.

O sistema não se destina à utilização clínica em ambientes hospitalares reais.

---

**Ponto Vital — EnfermagemFlow | SoulCode | 2026**

**Projeto 05 — Homologação funcional concluída em 08/12/2026.**

**Resultado da homologação original: 9 de 9 cenários aprovados — 100%.**

**Atualização de segurança de 09/12/2026: 7 de 7 testes complementares aprovados — 100% no escopo acadêmico.**
