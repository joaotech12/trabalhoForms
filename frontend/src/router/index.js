import { createRouter, createWebHistory } from 'vue-router';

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
  { path: '/:caminho(.*)*', name: 'nao-encontrado', component: () => import('@/views/NaoEncontradoView.vue') },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.afterEach((rota) => {
  if (rota.meta.titulo) document.title = `${rota.meta.titulo} · Formulado`;
});

export default router;
