import pool from '../db/db.js';

const MULTIPLICADORES = {
    MILHAR: 4000,
    CENTENA: 600,
    DEZENA: 60,
    GRUPO: 18
};

export function tipoValido(tipo) {
    return Object.prototype.hasOwnProperty.call(MULTIPLICADORES, tipo);
}

export function getMultiplicador(tipo) {
    return MULTIPLICADORES[tipo];
}

export async function criarAposta(usuarioId, numero, tipo, valor) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const sorteio = await client.query(
            `SELECT id FROM sorteios WHERE status = 'ABERTO' ORDER BY id DESC LIMIT 1`
        );

        if (sorteio.rows.length === 0) {
            throw { status: 400, mensagem: 'Não há sorteio aberto no momento.' };
        }

        const sorteioId = sorteio.rows[0].id;

        const usuario = await client.query(
            `SELECT saldo FROM usuarios WHERE id = $1 FOR UPDATE`,
            [usuarioId]
        );

        const saldoAtual = parseFloat(usuario.rows[0].saldo);

        if (saldoAtual < valor) {
            throw { status: 400, mensagem: 'Saldo insuficiente.' };
        }

        await client.query(
            `UPDATE usuarios SET saldo = saldo - $1 WHERE id = $2`,
            [valor, usuarioId]
        );

        const aposta = await client.query(
            `INSERT INTO apostas (usuario_id, sorteio_id, numero, tipo, valor, status)
             VALUES ($1, $2, $3, $4, $5, 'PENDENTE')
             RETURNING *`,
            [usuarioId, sorteioId, numero, tipo, valor]
        );

        await client.query('COMMIT');

        return aposta.rows[0];

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

export async function listarApostasDoUsuario(usuarioId) {
    const resultado = await pool.query(
        `SELECT a.*, s.numero_sorteio, s.status AS status_sorteio
         FROM apostas a
         JOIN sorteios s ON s.id = a.sorteio_id
         WHERE a.usuario_id = $1
         ORDER BY a.criado_em DESC`,
        [usuarioId]
    );

    return resultado.rows;
}