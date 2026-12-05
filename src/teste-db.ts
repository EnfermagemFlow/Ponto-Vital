
import { pool } from "./config/db";

async function testarConexao() {
  try {
    // Testa a conexão com PostgreSQL
    const resultado = await pool.query(
      "SELECT current_database() AS banco"
    );

    console.log("Conexão realizada com sucesso!");
    console.log("Banco:", resultado.rows[0].banco);

  } catch (erro) {
    console.error("Erro ao conectar ao PostgreSQL:", erro);
    process.exitCode = 1;

  } finally {
    // Encerra a conexão após o teste
    await pool.end();
  }
}

testarConexao();
