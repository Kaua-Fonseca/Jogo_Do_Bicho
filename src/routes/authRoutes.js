import { Hono } from 'hono';
import { cadastro, login, me } from '../controllers/authController.js';
import { autenticar } from '../middlewares/authMiddleware.js';

const authRoutes = new Hono();

authRoutes.post('/cadastro', cadastro);
authRoutes.post('/login', login);
authRoutes.get('/me', autenticar, me);

export default authRoutes;