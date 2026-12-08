// Quem está logado: o token (o "crachá" que vai em cada pedido à API) e os dados do usuário.
// Fica no localStorage para continuar logado ao recarregar a página. Aqui não há chamadas HTTP.
import { computed, reactive } from 'vue';

const CHAVE = 'sessao';

function lerSalvo() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE)) ?? {};
  } catch {
    return {};
  }
}

const salvo = lerSalvo();
export const sessao = reactive({ token: salvo.token ?? '', usuario: salvo.usuario ?? null });

export const estaLogado = computed(() => Boolean(sessao.token));
export const ehAdmin = computed(() => sessao.usuario?.perfil === 'admin');

// Depois do login (ou para atualizar os dados do usuário)
export function guardarSessao({ token = sessao.token, usuario }) {
  sessao.token = token;
  sessao.usuario = usuario;
  localStorage.setItem(CHAVE, JSON.stringify({ token, usuario }));
}

export function encerrarSessao() {
  sessao.token = '';
  sessao.usuario = null;
  localStorage.removeItem(CHAVE);
}
