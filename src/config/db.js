"use strict";
/*
  Arquivo responsável pela configuração da conexão
  entre o backend e o banco de dados.
  Permite que o sistema acesse e manipule as informações.
*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.pool = void 0;
require("dotenv/config");
const pg_1 = require("pg");
// Verifica se a variável de ambiente foi configurada
if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL não configurada no .env");
}
// Cria a conexão centralizada com PostgreSQL
exports.pool = new pg_1.Pool({
    connectionString: process.env.DATABASE_URL,
});
//# sourceMappingURL=db.js.map