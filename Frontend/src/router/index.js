import { createRouter, createWebHistory } from 'vue-router';
import { ehAdmin, estaLogado } from '@/services/sessao';

// Cada tela é carregada só quando é aberta (import dinâmico = arquivo JS separado)
const routes = [
  { path: '/', name: 'painel', component: () => import('@/views/PainelView.vue'), meta: { titulo: 'Painel' } },
  { path: '/formularios/novo', name: 'novo', component: () => import('@/views/EditorView.vue'), meta: { titulo: 'Nova pesquisa' } },
  {
    path: '/formularios/:id/editar',
    name: 'editar',
    component: () => import('@/views/EditorView.vue'),
    props: true,
    meta: { titulo: 'Editor' },
  },
  {
    path: '/formularios/:id/dashboard',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    props: true,
    meta: { titulo: 'Dashboard' },
  },
  // Link público enviado aos clientes: sem o menu do sistema
  { path: '/f/:id', name: 'responder', component: () => import('@/views/ResponderView.vue'), props: true, meta: { publico: true } },
  { path: '/produtos', name: 'produtos', component: () => import('@/views/ProdutosView.vue'), meta: { titulo: 'Produtos' } },
  // Telas de entrada: sem o menu (publico) e só para quem ainda não entrou (entrada)
  { path: '/login', name: 'login', component: () => import('@/views/Login.vue'), meta: { publico: true, entrada: true, titulo: 'Entrar' } },
  { path: '/cadastro', name: 'cadastro', component: () => import('@/views/Home.vue'), meta: { publico: true, entrada: true, titulo: 'Criar conta' } },
  // Cadastro de usuários: só o administrador
  { path: '/usuarios', name: 'usuarios', component: () => import('@/views/UsuariosView.vue'), meta: { titulo: 'Usuários', soAdmin: true } },
  { path: '/:caminho(.*)*', name: 'nao-encontrado', component: () => import('@/views/NaoEncontradoView.vue') },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

// Antes de abrir cada tela: sem login vai para /login; já logado não vê login/cadastro;
// telas com meta.soAdmin só abrem para o administrador.
// (Isso só organiza o site. Quem protege os dados de verdade é a API, que confere token e perfil.)
router.beforeEach((rota) => {
  if (rota.meta.entrada) return estaLogado.value ? '/' : true;
  if (!rota.meta.publico && !estaLogado.value) return { name: 'login', query: { voltar: rota.fullPath } };
  if (rota.meta.soAdmin && !ehAdmin.value) return '/';
  return true;
});

router.afterEach((rota) => {
  if (rota.meta.titulo) document.title = `${rota.meta.titulo} · Central de Pesquisas`;
});

export default router;
