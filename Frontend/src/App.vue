<script setup>
import { computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { buscarUsuarioLogado } from '@/services/api';
import { avisos, fecharAviso } from '@/services/avisos';
import { ehAdmin, encerrarSessao, estaLogado, guardarSessao, sessao } from '@/services/sessao';

const rota = useRoute();
const router = useRouter();
const publico = computed(() => rota.meta.publico);

function sair() {
  encerrarSessao();
  router.push('/login');
}

// Ao abrir o site já logado, atualiza nome e perfil (o admin pode ter mudado o perfil)
onMounted(async () => {
  if (!estaLogado.value) return;
  try {
    guardarSessao({ usuario: await buscarUsuarioLogado() });
  } catch {
    /* token vencido: o api.js já leva para o login */
  }
});
</script>

<template>
  <header v-if="!publico" class="topo">
    <RouterLink to="/" class="marca">
      <span class="marca-icone">≡</span>
      <span>Central de Pesquisas</span>
    </RouterLink>
    <nav class="menu">
      <RouterLink to="/" :class="{ ativo: rota.name === 'painel' }">Painel</RouterLink>
      <RouterLink to="/formularios/novo" :class="{ ativo: rota.name === 'novo' }">+ Nova pesquisa</RouterLink>
      <RouterLink to="/produtos" :class="{ ativo: rota.name === 'produtos' }">Produtos</RouterLink>
      <RouterLink v-if="ehAdmin" to="/usuarios" :class="{ ativo: rota.name === 'usuarios' }">Usuários</RouterLink>
    </nav>
    <div v-if="sessao.usuario" class="quem">
      <span>{{ sessao.usuario.nome }}</span>
      <span class="etiqueta" :class="{ roxa: ehAdmin }">{{ ehAdmin ? 'Admin' : 'Usuário' }}</span>
      <button class="botao pequeno fantasma" @click="sair">Sair</button>
    </div>
  </header>

  <RouterView v-slot="{ Component }">
    <Transition name="pagina" mode="out-in">
      <component :is="Component" :key="rota.path" />
    </Transition>
  </RouterView>

  <!-- Avisos rápidos (services/avisos.js) -->
  <TransitionGroup tag="div" name="aviso" class="avisos">
    <div v-for="a in avisos" :key="a.id" class="aviso" :class="a.tipo" @click="fecharAviso(a.id)">
      <span>{{ a.tipo === 'erro' ? '⚠' : a.tipo === 'info' ? 'ℹ' : '✓' }}</span>
      {{ a.texto }}
    </div>
  </TransitionGroup>
</template>

<style scoped>
.quem { display: flex; align-items: center; gap: 8px; font-size: 0.88rem; }
</style>
