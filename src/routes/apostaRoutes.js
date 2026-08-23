import { Hono } from 'hono';
import { apostar, minhasApostas } from '../controllers/apostaController.js';
import { autenticar } from '../middlewares/authMiddleware.js';

const apostaRoutes = new Hono();

apostaRoutes.use('/*', autenticar);

apostaRoutes.post('/', apostar);
apostaRoutes.get('/', minhasApostas);

export default apostaRoutes;