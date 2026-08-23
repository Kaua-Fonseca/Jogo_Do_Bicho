import { abrirSorteio, realizarSorteio, buscarResultado, sorteioAberto, listarSorteios } from '../services/sorteioService.js';

export async function aberto(c) {
  try { return c.json({ sorteio: await sorteioAberto() }); }
  catch (error) { console.error(error); return c.json({ erro: 'Erro ao buscar sorteio aberto.' }, 500); }
}
export async function listar(c) {
  try { return c.json({ sorteios: await listarSorteios() }); }
  catch (error) { console.error(error); return c.json({ erro: 'Erro ao listar sorteios.' }, 500); }
}
export async function abrir(c) {
  try { return c.json({ mensagem: 'Sorteio aberto!', sorteio: await abrirSorteio() }, 201); }
  catch (error) { console.error(error); return c.json({ erro: 'Erro ao abrir sorteio.' }, 500); }
}
export async function sortear(c) {
  try { return c.json({ mensagem: 'Sorteio realizado!', ...await realizarSorteio(c.req.param('id')) }); }
  catch (error) { if (error.status) return c.json({ erro: error.mensagem }, error.status); console.error(error); return c.json({ erro: 'Erro ao realizar sorteio.' }, 500); }
}
export async function resultado(c) {
  try { const dados = await buscarResultado(c.req.param('id')); return dados ? c.json(dados) : c.json({ erro: 'Sorteio não encontrado.' }, 404); }
  catch (error) { console.error(error); return c.json({ erro: 'Erro ao buscar resultado.' }, 500); }
}
