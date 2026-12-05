/*
  Arquivo responsável pela configuração da conexão
  entre o backend e o banco de dados.
  Permite que o sistema acesse e manipule as informações.
*/


import "dotenv/config";
import { Pool } from "pg";

// Verifica se a variável de ambiente foi configurada
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL não configurada no .env");
}

// Cria a conexão centralizada com PostgreSQL
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
