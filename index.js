import express from 'express';
import pool from './src/db/db.js';

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        mensagem: 'Sistema de Sorteios - Simulação Acadêmica'
    });
});

app.get('/api/teste', (req, res) => {
    res.json({
        sucesso: true,
        mensagem: 'API funcionando corretamente!'
    });
});

app.get('/api/db-teste', async (req, res) => {
    try {
        const resultado = await pool.query('SELECT NOW()');

        res.json({
            sucesso: true,
            mensagem: 'PostgreSQL conectado!',
            horario: resultado.rows[0].now
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            sucesso: false,
            mensagem: 'Erro ao conectar ao PostgreSQL'
        });
    }
});

app.listen(3000, () => {
    console.log('Servidor iniciado em http://localhost:3000');
});