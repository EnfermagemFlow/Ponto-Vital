# Ponto Vital (`EnfermagemFlow/Ponto-Vital`)

Sistema web para gestão assistencial por leito em turnos de enfermagem (medicações, curativos e sinais vitais), com cálculo de porcentagem de conclusão do plantão e alertas automáticos de atraso.

## Estrutura do Projeto

- `database/`: Scripts SQL (`schema.sql` e `seed.sql`) para PostgreSQL.
- `src/config/`: Conexão com o banco de dados (`db.ts`).
- `src/models/`: Classes POO em TypeScript (`TarefaEnfermagem.ts` e `EscalaPlantao.ts`).
- `src/controllers/`: Regras de negócio e consultas SQL (`alasController.ts` e `tarefasController.ts`).
- `src/routes/`: Rotas Express (`alasRoutes.ts` e `tarefasRoutes.ts`).
- `src/server.ts`: Servidor principal.
- `public/`: Interface semântica (`index.html`, `style.css` e `app.js`).

## Como Executar

1. Crie o banco `ponto_vital` no PostgreSQL e execute `database/schema.sql` seguido de `database/seed.sql`.
2. Copie `.env.example` para `.env` e preencha sua senha do PostgreSQL.
3. Instale as dependências e inicie o servidor:
   ```bash
   npm install
   npm run dev
   ```
4. Acesse `http://localhost:3000`.
