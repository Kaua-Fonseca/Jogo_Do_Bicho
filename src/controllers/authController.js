import jwt from 'jsonwebtoken';
import { cadastrarUsuario, autenticarUsuario, buscarUsuarioPorId } from '../services/authService.js';

function normalizarCpf(cpf = '') {
    return String(cpf).replace(/\D/g, '');
}

function cpfValido(cpf) {
    if (!/^\d{11}$/.test(cpf) || /^([0-9])\1{10}$/.test(cpf)) return false;

    let soma = 0;
    for (let i = 0; i < 9; i++) soma += Number(cpf[i]) * (10 - i);
    let digito = (soma * 10) % 11;
    if (digito === 10) digito = 0;
    if (digito !== Number(cpf[9])) return false;

    soma = 0;
    for (let i = 0; i < 10; i++) soma += Number(cpf[i]) * (11 - i);
    digito = (soma * 10) % 11;
    if (digito === 10) digito = 0;

    return digito === Number(cpf[10]);
}

export async function cadastro(c) {
    try {
        const { nome, email, senha, cpf: cpfInformado } = await c.req.json();
        const cpf = normalizarCpf(cpfInformado);

        if (!nome || !email || !senha || !cpf) {
            return c.json({ erro: 'Nome, CPF, email e senha são obrigatórios.' }, 400);
        }

        if (!cpfValido(cpf)) {
            return c.json({ erro: 'Informe um CPF válido.' }, 400);
        }

        const usuario = await cadastrarUsuario(nome.trim(), email.trim().toLowerCase(), senha, cpf);

        return c.json({
            mensagem: 'Usuário cadastrado com sucesso!',
            usuario
        }, 201);
    } catch (error) {
        console.error('Erro no cadastro:', error);

        if (error.code === '23505') {
            return c.json({ erro: 'Este email ou CPF já está cadastrado.' }, 409);
        }

        return c.json({ erro: 'Erro ao cadastrar usuário.' }, 500);
    }
}

export async function login(c) {
    try {
        const { email, senha } = await c.req.json();

        if (!email || !senha) {
            return c.json({ erro: 'Email e senha são obrigatórios.' }, 400);
        }

        const usuario = await autenticarUsuario(email, senha);

        if (!usuario) {
            return c.json({ erro: 'Email ou senha inválidos.' }, 401);
        }

        const token = jwt.sign(
            { id: usuario.id, nome: usuario.nome, email: usuario.email },
            process.env.JWT_SECRET,
            { expiresIn: '2h' }
        );

        c.header('Set-Cookie', `jb_token=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=7200`);

        return c.json({ mensagem: 'Login realizado com sucesso!', token, usuario });
    } catch (error) {
        console.error('Erro no login:', error);
        return c.json({ erro: 'Erro ao realizar login.' }, 500);
    }
}

export async function me(c) {
    try {
        const usuarioId = c.get('usuarioId');
        const usuario = await buscarUsuarioPorId(usuarioId);

        if (!usuario) return c.json({ erro: 'Usuário não encontrado.' }, 404);

        return c.json({ usuario });
    } catch (error) {
        console.error('Erro ao buscar usuário logado:', error);
        return c.json({ erro: 'Erro ao buscar dados do usuário.' }, 500);
    }
}
