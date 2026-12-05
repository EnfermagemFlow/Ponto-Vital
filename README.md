# Ponto Vital — EnfermagemFlow

**Projeto 05 | Bootcamp SoulCode | 2026**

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

## 3. Tecnologias utilizadas

- HTML5
- CSS3
- TypeScript
- Node.js
- Express
- PostgreSQL
- pg (node-postgres)
- dotenv
- CORS
- Fetch API
- Git e GitHub

## 4. Arquitetura do sistema

O projeto utiliza uma arquitetura organizada em camadas, separando a interface, as rotas, os controladores, os modelos e a conexão com o banco de dados.

**Fluxo de comunicação:**

Interface → API REST → Controllers → PostgreSQL

A conexão com o banco é centralizada através do pg.Pool, permitindo seu compartilhamento entre os componentes do backend.

## 5. Estrutura do projeto

- `database/`: Scripts SQL para criação das tabelas e inserção dos dados iniciais.
- `src/config/`: Configuração centralizada da conexão com PostgreSQL.
- `src/models/`: Classes de programação orientada a objetos.
- `src/controllers/`: Controladores e consultas SQL.
- `src/routes/`: Rotas da API Express, conforme estrutura planejada.
- `src/server.ts`: Servidor principal, conforme estrutura planejada.
- `src/teste-db.ts`: Teste isolado de conexão com PostgreSQL.
- `public/`: Interface web do sistema.
- `.env.example`: Modelo de configuração das variáveis de ambiente.
- `.gitignore`: Proteção de credenciais e exclusão de arquivos desnecessários do rastreamento de novos arquivos.
- `package.json`: Dependências e scripts do projeto.
- `tsconfig.json`: Configuração do TypeScript.
- `README.md`: Documentação técnica.

## 6. Programação orientada a objetos

### TarefaEnfermagem

Classe responsável pela representação das tarefas assistenciais.

Métodos previstos:

- `concluir()`: Registra a conclusão da tarefa.
- `estaAtrasada()`: Verifica se uma tarefa pendente ultrapassou seu horário limite.

### EscalaPlantao

Classe responsável pelo gerenciamento da coleção de tarefas e pelo cálculo do percentual de conclusão do plantão.

## 7. Banco de dados

O sistema utiliza PostgreSQL como banco de dados relacional, sem utilização de ORM.

### alas_hospitalares

Responsável pelo armazenamento dos setores hospitalares.

### tarefas_cuidado

Responsável pelo armazenamento das tarefas assistenciais, incluindo leito, descrição, horário limite, prioridade, situação de conclusão e vínculo com a ala hospitalar.

### Relacionamento

Uma ala hospitalar pode possuir várias tarefas de cuidado, estabelecendo um relacionamento de um para muitos (1:N).

Os scripts estão disponíveis em:

- `database/schema.sql`
- `database/seed.sql`

Os registros utilizados para demonstração são destinados a testes acadêmicos e devem ser sintéticos.

## 8. Endpoints da API

Endpoints previstos nos requisitos do projeto:

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/alas` | Listar alas hospitalares. |
| GET | `/api/tarefas` | Listar tarefas assistenciais. |
| POST | `/api/tarefas` | Cadastrar uma nova tarefa. |
| PATCH | `/api/tarefas/:id/concluir` | Registrar a conclusão de uma tarefa. |

A disponibilidade dos endpoints depende da conclusão e integração das respectivas funcionalidades.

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
npm install
```

### 9.3. Configurar o banco de dados

Crie um banco PostgreSQL com o nome:

```sql
CREATE DATABASE ponto_vital;
```

No banco de demonstração, execute os scripts SQL revisados na seguinte ordem:

1. `database/schema.sql`
2. `database/seed.sql`

**Atenção:** o script schema.sql contém comandos de exclusão de tabelas. Utilize-o somente em ambientes de desenvolvimento ou demonstração nos quais a perda dos dados existentes seja aceitável.

### 9.4. Configurar as variáveis de ambiente

Copie o arquivo `.env.example` para `.env`.

```bash
cp .env.example .env
```

Configure sua senha local do PostgreSQL:

```env
DATABASE_URL=postgresql://postgres:SUA_SENHA@localhost:5432/ponto_vital
```

O arquivo `.env` é individual e não deve ser compartilhado ou enviado ao GitHub.

### 9.5. Testar a conexão

```bash
npx tsx src/teste-db.ts
```

Resultado esperado:

```text
Conexão realizada com sucesso!
Banco: ponto_vital
```

### 9.6. Iniciar o servidor

```bash
npm run dev
```

Acesse:

http://localhost:3000

## 10. Cenários de homologação

### Cenário Regular

- Cadastrar tarefas em diferentes alas.
- Utilizar horários dentro do prazo.
- Verificar os filtros disponíveis.
- Concluir tarefas e acompanhar a atualização do progresso.

### Cenário Alerta/Atraso

- Utilizar tarefas pendentes com horários expirados.
- Verificar a identificação automática de atraso.
- Validar o filtro de tarefas pendentes.
- Confirmar a atualização da interface após a conclusão.

## 11. Organização do desenvolvimento

O desenvolvimento é realizado de forma colaborativa, utilizando Git e GitHub para controle de versão.

Convenções de branches:

- `main`: Branch principal.
- `feat/`: Desenvolvimento de funcionalidades.
- `fix/`: Correção de problemas.
- `docs/`: Atualização da documentação.

As alterações devem ser submetidas através de Pull Requests, permitindo revisão e validação antes da integração à branch principal.

## 12. Status do projeto

- [x] Estrutura inicial do projeto.
- [x] Configuração das dependências.
- [x] Conexão centralizada com PostgreSQL.
- [x] Configuração das variáveis de ambiente.
- [x] Teste isolado de conexão.
- [ ] Validação final da modelagem relacional.
- [ ] Integração completa das funcionalidades.
- [ ] Homologação dos cenários Regular e Alerta/Atraso.

## 13. Finalidade acadêmica

Projeto desenvolvido durante o bootcamp SoulCode, com finalidade educacional, aplicando conhecimentos de desenvolvimento web, programação orientada a objetos, banco de dados relacional, APIs REST e metodologias ágeis.

O sistema não se destina à utilização clínica em ambientes hospitalares reais.

---

**Ponto Vital — EnfermagemFlow | SoulCode | 2026**
