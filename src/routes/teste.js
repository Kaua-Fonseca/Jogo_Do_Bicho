import { Router } from 'express';

const router = Router();

router.get('/teste', (req, res) => {
    res.json({
        sucesso: true,
        mensagem: 'API funcionando corretamente!'
    });
});

export default router;