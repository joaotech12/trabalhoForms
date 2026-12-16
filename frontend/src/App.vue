<script setup>
import { computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { UserRound } from 'lucide-vue-next';
import Botao from '@/comum/components/Botao.vue';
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
  <header v-if="!publico" class="topo-sistema">
    <!-- A barra "/" é a assinatura da marca: é o atalho para inserir blocos no editor -->
    <RouterLink to="/" class="topo-sistema__marca titulo-formulado">
      Formulado<span class="topo-sistema__barra" aria-hidden="true">/</span>
    </RouterLink>

    <nav v-if="sessao.usuario" class="topo-sistema__conta" aria-label="Sua conta">
      <RouterLink v-if="ehAdmin" to="/usuarios" class="topo-sistema__link">Usuários</RouterLink>
      <!-- O nome leva para "Minha conta" (no celular fica só o ícone) -->
      <RouterLink to="/conta" class="topo-sistema__link topo-sistema__conta-link" title="Minha conta">
        <UserRound :size="16" aria-hidden="true" />
        <span class="topo-sistema__nome">{{ sessao.usuario.nome }}</span>
        <span class="so-leitor">(minha conta)</span>
      </RouterLink>
      <span class="topo-sistema__perfil" :class="{ 'topo-sistema__perfil--admin': ehAdmin }">
        {{ ehAdmin ? 'Admin' : 'Usuário' }}
      </span>
      <Botao variante="fantasma" @click="sair">Sair</Botao>
    </nav>
  </header>

  <RouterView v-slot="{ Component }">
    <Transition name="pagina" mode="out-in">
      <!-- meta.tela mantém a mesma tela entre rotas (ex.: o editor, ao criar o formulário novo) -->
      <component :is="Component" :key="rota.meta.tela ?? rota.path" />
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
/* Topo do sistema: a marca e, à direita, quem está logado (53px de altura: o editor conta com isso) */
.topo-sistema {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--espaco-4);
  height: 53px;
  padding: 0 var(--espaco-6);
  background: var(--cor-papel);
  border-bottom: 1px solid var(--cor-borda);
}
.topo-sistema__marca { font-size: 1.3rem; color: var(--cor-texto); text-decoration: none; }
.topo-sistema__barra { margin-left: 1px; color: var(--cor-caneta); }

.topo-sistema__conta { display: flex; align-items: center; gap: var(--espaco-3); font-size: 0.88rem; }
.topo-sistema__link { color: var(--cor-texto-suave); text-decoration: none; }
.topo-sistema__link:hover,
.topo-sistema__link.router-link-active { color: var(--cor-texto); }
.topo-sistema__conta-link { display: inline-flex; align-items: center; gap: var(--espaco-1); }
.topo-sistema__nome { color: var(--cor-texto); }
.topo-sistema__perfil {
  padding: 2px var(--espaco-2);
  border: 1px solid var(--cor-borda);
  border-radius: var(--canto);
  color: var(--cor-texto-suave);
  font-size: 0.78rem;
}
.topo-sistema__perfil--admin { border-color: var(--cor-caneta); color: var(--cor-caneta); }

@media (max-width: 600px) {
  .topo-sistema { padding: 0 var(--espaco-4); }
  .topo-sistema__nome { display: none; }
}
</style>
