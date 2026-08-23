import {
    processarPagamento,
    processarSaque,
    listarPagamentosDoUsuario
} from '../services/pagamentoService.js';

export async function pagar(c) {
    try {
        const usuarioId = c.get('usuarioId');
        const { valor, metodo } = await c.req.json();

        if (!valor || Number(valor) <= 0) {
            return c.json({ erro: 'Informe um valor válido para o depósito.' }, 400);
        }

        const pagamento = await processarPagamento(usuarioId, Number(valor), metodo);

        if (pagamento.status === 'RECUSADO') {
            return c.json({
                mensagem: 'Depósito recusado pela operadora (simulação).',
                pagamento
            }, 402);
        }

        return c.json({
            mensagem: 'Depósito aprovado! Saldo atualizado.',
            pagamento
        }, 201);
    } catch (error) {
        console.error('Erro ao processar pagamento:', error);
        return c.json({ erro: 'Erro ao processar depósito.' }, 500);
    }
}

export async function sacar(c) {
    try {
        const usuarioId = c.get('usuarioId');
        const { valor } = await c.req.json();
        const valorNumerico = Number(valor);

        if (!valorNumerico || valorNumerico <= 0) {
            return c.json({ erro: 'Informe um valor válido para o saque.' }, 400);
        }

        const resultado = await processarSaque(usuarioId, valorNumerico);

        if (resultado.insuficiente) {
            return c.json({
                erro: 'Saldo insuficiente para realizar o saque simulado.'
            }, 400);
        }

        return c.json({
            mensagem: 'Saque simulado concluído! Saldo atualizado.',
            pagamento: resultado.pagamento,
            saldo: resultado.saldo
        }, 201);
    } catch (error) {
        console.error('Erro ao processar saque:', error);
        return c.json({ erro: 'Erro ao processar saque.' }, 500);
    }
}

export async function meusPagamentos(c) {
    try {
        const usuarioId = c.get('usuarioId');
        const pagamentos = await listarPagamentosDoUsuario(usuarioId);
        return c.json({ pagamentos });
    } catch (error) {
        console.error('Erro ao listar pagamentos:', error);
        return c.json({ erro: 'Erro ao listar pagamentos.' }, 500);
    }
}
