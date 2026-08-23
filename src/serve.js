import 'dotenv/config';
import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';

import authRoutes from './routes/authRoutes.js';
import apostaRoutes from './routes/apostaRoutes.js';
import pagamentoRoutes from './routes/pagamentoRoutes.js';
import sorteioRoutes from './routes/sorteioRoutes.js';

const app = new Hono();

app.use('/*', serveStatic({
    root: './public'
}));

app.route('/api/auth', authRoutes);
app.route('/api/apostas', apostaRoutes);
app.route('/api/pagamentos', pagamentoRoutes);
app.route('/api/sorteios', sorteioRoutes);

app.get('/', (c) => c.redirect('/index/login.html'));
app.get('/menu', (c) => c.redirect('/index/menu.html'));
app.get('/login', (c) => c.redirect('/index/login.html'));


serve({
    fetch: app.fetch,
    port: 3000
});

console.log('Servidor iniciado em http://localhost:3000');