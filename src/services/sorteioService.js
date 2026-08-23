import pool from '../db/db.js';
import { getMultiplicador } from './apostaService.js';

function calcularGrupo(numeroSorteado) {
  const dezena = parseInt(numeroSorteado.slice(-2), 10);
  return Math.ceil((dezena === 0 ? 100 : dezena) / 4);
}

function apostaGanhou(aposta, resultado) {
  const apostaNumero = String(aposta.numero).padStart(4, '0');
  switch (aposta.tipo) {
    case 'MILHAR': return apostaNumero === resultado.numero;
    case 'CENTENA': return apostaNumero.slice(-3) === resultado.numero.slice(-3);
    case 'DEZENA': return apostaNumero.slice(-2) === resultado.numero.slice(-2);
    case 'GRUPO': return parseInt(apostaNumero, 10) === resultado.grupo;
    default: return false;
  }
}

export async function sorteioAberto() {
  const r = await pool.query(`SELECT * FROM sorteios WHERE status = 'ABERTO' ORDER BY id DESC LIMIT 1`);
  return r.rows[0] || null;
}

export async function listarSorteios() {
  const r = await pool.query(`
    SELECT s.*, r.numero, r.grupo
    FROM sorteios s LEFT JOIN resultado_sorteio r ON r.sorteio_id = s.id
    ORDER BY s.id DESC LIMIT 30`);
  return r.rows;
}

export async function abrirSorteio() {
  const aberto = await sorteioAberto();
  if (aberto) return aberto;
  const proximo = await pool.query(`SELECT COALESCE(MAX(numero_sorteio), 0) + 1 AS proximo FROM sorteios`);
  const sorteio = await pool.query(
    `INSERT INTO sorteios (numero_sorteio, status) VALUES ($1, 'ABERTO') RETURNING *`, [proximo.rows[0].proximo]
  );
  return sorteio.rows[0];
}

export async function realizarSorteio(sorteioId) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const sorteio = await client.query(`SELECT * FROM sorteios WHERE id = $1 AND status = 'ABERTO' FOR UPDATE`, [sorteioId]);
    if (!sorteio.rows.length) throw { status: 400, mensagem: 'Sorteio não encontrado ou já encerrado.' };

    const numeroSorteado = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
    const grupo = calcularGrupo(numeroSorteado);
    const resultadoInserido = await client.query(
      `INSERT INTO resultado_sorteio (sorteio_id, numero, grupo) VALUES ($1, $2, $3) RETURNING *`,
      [sorteioId, numeroSorteado, grupo]
    );
    const resultado = resultadoInserido.rows[0];
    await client.query(`UPDATE sorteios SET status = 'ENCERRADO', data_sorteio = CURRENT_TIMESTAMP WHERE id = $1`, [sorteioId]);

    const apostas = await client.query(`SELECT * FROM apostas WHERE sorteio_id = $1 AND status = 'PENDENTE'`, [sorteioId]);
    let vencedoras = 0;
    let premios = 0;
    for (const aposta of apostas.rows) {
      const ganhou = apostaGanhou(aposta, resultado);
      await client.query(`UPDATE apostas SET status = $1 WHERE id = $2`, [ganhou ? 'GANHOU' : 'PERDEU', aposta.id]);
      if (ganhou) {
        const premio = Number(aposta.valor) * getMultiplicador(aposta.tipo);
        vencedoras += 1; premios += premio;
        await client.query(`UPDATE usuarios SET saldo = saldo + $1 WHERE id = $2`, [premio, aposta.usuario_id]);
        await client.query(
          `INSERT INTO pagamentos (usuario_id, aposta_id, valor, metodo, tipo, status)
           VALUES ($1, $2, $3, 'PREMIO_SORTEIO', 'PREMIO', 'APROVADO')`,
          [aposta.usuario_id, aposta.id, premio]
        );
      }
    }
    await client.query('COMMIT');
    return { resultado, apostasProcessadas: apostas.rows.length, vencedoras, premios };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
}

export async function buscarResultado(sorteioId) {
  const r = await pool.query(`
    SELECT s.id, s.numero_sorteio, s.status, s.data_sorteio, r.numero, r.grupo, r.criado_em
    FROM sorteios s LEFT JOIN resultado_sorteio r ON r.sorteio_id = s.id WHERE s.id = $1`, [sorteioId]);
  return r.rows[0];
}
