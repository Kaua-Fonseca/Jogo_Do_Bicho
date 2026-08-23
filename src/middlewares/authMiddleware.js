import jwt from 'jsonwebtoken';

function obterCookie(cookieHeader, nome) {
    if (!cookieHeader) return null;
    const item = cookieHeader.split(';').map(v => v.trim()).find(v => v.startsWith(nome + '='));
    return item ? decodeURIComponent(item.slice(nome.length + 1)) : null;
}

export async function autenticar(c, next) {
    const authHeader = c.req.header('Authorization');
    const tokenBearer = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    const tokenCookie = obterCookie(c.req.header('Cookie'), 'jb_token');
    const token = tokenBearer || tokenCookie;

    if (!token) {
        return c.json({ erro: 'Token não fornecido.' }, 401);
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        c.set('usuarioId', payload.id);
        await next();
    } catch (error) {
        console.error('Falha na autenticação:', error.message);
        return c.json({ erro: 'Token inválido ou expirado.' }, 401);
    }
}
