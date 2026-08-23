import { criarAposta, listarApostasDoUsuario, tipoValido } from '../services/apostaService.js';

export async function apostar(c) {
    try {
        const usuarioId = c.get('usuarioId');
        const { numero, tipo, valor } = await c.req.json();

        if (!numero || !tipo || valor === undefined) {
            return c.json({
                erro: 'Número, tipo e valor são obrigatórios.'
            }, 400);
        }

        if (!tipoValido(tipo)) {
            return c.json({
                erro: 'Tipo de aposta inválido. Use MILHAR, CENTENA, DEZENA ou GRUPO.'
            }, 400);
        }

        if (Number(valor) <= 0) {
            return c.json({
                erro: 'O valor da aposta deve ser maior que zero.'
            }, 400);
        }

        const aposta = await criarAposta(usuarioId, numero, tipo, valor);

        return c.json({
            mensagem: 'Aposta registrada com sucesso!',
            aposta
        }, 201);

    } catch (error) {
        if (error.status) {
            return c.json({ erro: error.mensagem }, error.status);
        }

        console.error('Erro ao registrar aposta:', error);

        return c.json({
            erro: 'Erro ao registrar aposta.'
        }, 500);
    }
}

export async function minhasApostas(c) {
    try {
        const usuarioId = c.get('usuarioId');
        const apostas = await listarApostasDoUsuario(usuarioId);

        return c.json({ apostas });

    } catch (error) {
        console.error('Erro ao listar apostas:', error);

        return c.json({
            erro: 'Erro ao listar apostas.'
        }, 500);
    }
}