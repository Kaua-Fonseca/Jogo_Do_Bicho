const API_BASE = '/api';
function obterToken(){return localStorage.getItem('jb_token');}
function obterUsuario(){const bruto=localStorage.getItem('jb_usuario');try{return bruto?JSON.parse(bruto):null;}catch{return null;}}
function salvarSessao(token,usuario){
    if(!token) throw new Error('O servidor não retornou um token de sessão.');
    localStorage.setItem('jb_token',token);
    localStorage.setItem('jb_usuario',JSON.stringify(usuario||{}));
}
function atualizarUsuarioSalvo(usuario){localStorage.setItem('jb_usuario',JSON.stringify(usuario));}
function encerrarSessao(){localStorage.removeItem('jb_token');localStorage.removeItem('jb_usuario');}
function exigirLogin(){
    const token = obterToken();
    const usuario = obterUsuario();
    if (!token || !usuario) {
        window.location.replace('/login');
        return false;
    }
    return true;
}
async function apiFetch(caminho,opcoes={}){
    const token=obterToken();
    const headers={'Content-Type':'application/json',...(opcoes.headers||{})};
    if(token) headers.Authorization=`Bearer ${token}`;
    let resposta;
    try {
        resposta=await fetch(`${API_BASE}${caminho}`,{...opcoes,headers,credentials:'same-origin'});
    } catch(error) {
        console.error('Falha de comunicação com a API:',error);
        return {ok:false,status:0,dados:{erro:'Não foi possível conectar ao servidor.'}};
    }
    // Se houver um token antigo/inválido no localStorage, tenta novamente usando
    // o cookie de sessão criado pelo servidor no login. Isso evita o loop de login.
    if(resposta.status===401 && token){
        const retryHeaders={'Content-Type':'application/json',...(opcoes.headers||{})};
        try {
            resposta=await fetch(`${API_BASE}${caminho}`,{...opcoes,headers:retryHeaders,credentials:'same-origin'});
        } catch(error) {
            return {ok:false,status:0,dados:{erro:'Não foi possível conectar ao servidor.'}};
        }
    }
    if(resposta.status===401){
        encerrarSessao();
        if(!location.pathname.endsWith('/login.html')) window.location.replace('/index/login.html');
        return null;
    }
    const dados=await resposta.json().catch(()=>({}));
    return {ok:resposta.ok,status:resposta.status,dados};
}
function formatarMoeda(valor){return Number(valor||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}
function formatarCpf(cpf=''){const v=String(cpf).replace(/\D/g,'');return v.length===11?v.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/,'$1.$2.$3-$4'):'CPF não informado';}
function mostrarMensagem(elemento,texto,tipo='erro'){elemento.textContent=texto;elemento.className=`mensagem ${tipo}`;}
function configurarLogout(botao){if(botao)botao.addEventListener('click',()=>{encerrarSessao();window.location.replace('/index/login.html');});}
