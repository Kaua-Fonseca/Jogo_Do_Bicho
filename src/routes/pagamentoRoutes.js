import { Hono } from 'hono';
import { pagar, sacar, meusPagamentos } from '../controllers/pagamentoController.js';
import { autenticar } from '../middlewares/authMiddleware.js';

const pagamentoRoutes = new Hono();

pagamentoRoutes.use('/*', autenticar);
pagamentoRoutes.post('/', pagar);
pagamentoRoutes.post('/saque', sacar);
pagamentoRoutes.get('/', meusPagamentos);

export default pagamentoRoutes;
