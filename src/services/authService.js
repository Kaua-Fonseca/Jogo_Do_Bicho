import pool from '../db/db.js';
import bcrypt from 'bcryptjs';

export async function cadastrarUsuario(nome, email, senha, cpf) {
    const senhaHash = await bcrypt.hash(senha, 10);

    const resultado = await pool.query(
        `INSERT INTO usuarios (nome, email, senha, cpf)
         VALUES ($1, $2, $3, $4)
         RETURNING id, nome, email, cpf, saldo, criado_em`,
        [nome, email, senhaHash, cpf]
    );

    return resultado.rows[0];
}

export async function autenticarUsuario(email, senha) {
    const resultado = await pool.query(
        `SELECT id, nome, email, cpf, senha, saldo
         FROM usuarios
         WHERE email = $1`,
        [email]
    );

    const usuario = resultado.rows[0];

    if (!usuario) return null;

    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    if (!senhaValida) return null;

    delete usuario.senha;
    return usuario;
}

export async function buscarUsuarioPorId(id) {
    const resultado = await pool.query(
        `SELECT id, nome, email, cpf, saldo, criado_em
         FROM usuarios
         WHERE id = $1`,
        [id]
    );

    return resultado.rows[0];
}
