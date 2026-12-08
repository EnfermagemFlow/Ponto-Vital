"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = require("./config/db");
async function testarConexao() {
    try {
        // Testa a conexão com PostgreSQL
        const resultado = await db_1.pool.query("SELECT current_database() AS banco");
        console.log("Conexão realizada com sucesso!");
        console.log("Banco:", resultado.rows[0].banco);
    }
    catch (erro) {
        console.error("Erro ao conectar ao PostgreSQL:", erro);
        process.exitCode = 1;
    }
    finally {
        // Encerra a conexão após o teste
        await db_1.pool.end();
    }
}
testarConexao();
//# sourceMappingURL=teste-db.js.map