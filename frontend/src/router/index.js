import { createRouter, createWebHistory } from 'vue-router';
import { ehAdmin, estaLogado } from '@/services/sessao';

// Cada tela é carregada só quando é aberta (import dinâmico = arquivo JS separado)
const routes = [
  { path: '/', name: 'inicio', component: () => import('@/modulos/formularios/InicioView.vue'), meta: { titulo: 'Meus formulários' } },
  // As duas rotas do editor dividem a mesma tela (meta.tela): ao criar o formulário, o endereço muda sem recarregar
  {
    path: '/formularios/novo',
    name: 'novo',
    component: () => import('@/modulos/editor/EditorView.vue'),
    meta: { titulo: 'Novo formulário', tela: 'editor' },
  },
  {
    path: '/formularios/:id/editar',
    name: 'editar',
    component: () => import('@/modulos/editor/EditorView.vue'),
    props: true,
    meta: { titulo: 'Editor', tela: 'editor' },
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
  // Minha conta: cada um muda o próprio nome e a senha
  { path: '/conta', name: 'conta', component: () => import('@/modulos/conta/ContaView.vue'), meta: { titulo: 'Minha conta' } },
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
  if (rota.meta.titulo) document.title = `${rota.meta.titulo} · Formulado`;
});

export default router;