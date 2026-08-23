import pool from '../db/db.js';

export async function processarPagamento(usuarioId, valor, metodo = 'PIX_FICTICIO') {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const aprovado = Math.random() > 0.05;
    const status = aprovado ? 'APROVADO' : 'RECUSADO';
    const pagamento = await client.query(
      `INSERT INTO pagamentos (usuario_id, valor, metodo, tipo, status)
       VALUES ($1, $2, $3, 'DEPOSITO', $4) RETURNING *`,
      [usuarioId, valor, metodo, status]
    );
    if (aprovado) {
      await client.query(`UPDATE usuarios SET saldo = saldo + $1 WHERE id = $2`, [valor, usuarioId]);
    }
    await client.query('COMMIT');
    return pagamento.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
}

export async function processarSaque(usuarioId, valor, metodo = 'SAQUE_FICTICIO') {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const debito = await client.query(
      `UPDATE usuarios SET saldo = saldo - $1 WHERE id = $2 AND saldo >= $1 RETURNING id, saldo`,
      [valor, usuarioId]
    );
    if (!debito.rowCount) { await client.query('ROLLBACK'); return { insuficiente: true }; }
    const saque = await client.query(
      `INSERT INTO pagamentos (usuario_id, valor, metodo, tipo, status)
       VALUES ($1, $2, $3, 'SAQUE', 'APROVADO') RETURNING *`,
      [usuarioId, valor, metodo]
    );
    await client.query('COMMIT');
    return { pagamento: saque.rows[0], saldo: debito.rows[0].saldo };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
}

export async function listarPagamentosDoUsuario(usuarioId) {
  const resultado = await pool.query(
    `SELECT * FROM pagamentos WHERE usuario_id = $1 ORDER BY criado_em DESC LIMIT 100`, [usuarioId]
  );
  return resultado.rows;
}
