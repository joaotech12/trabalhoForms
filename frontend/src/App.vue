<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { avisos, fecharAviso } from '@/services/avisos';

const rota = useRoute();
const publico = computed(() => rota.meta.publico);
</script>

<template>
  <header v-if="!publico" class="topo-sistema">
    <!-- A barra "/" é a assinatura da marca: é o atalho para inserir blocos no editor -->
    <RouterLink to="/" class="topo-sistema__marca titulo-formulado">
      Formulado<span class="topo-sistema__barra" aria-hidden="true">/</span>
    </RouterLink>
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
/* Topo do sistema: só a marca, como no Tally (53px de altura: o editor conta com isso) */
.topo-sistema {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  height: 53px;
  padding: 0 var(--espaco-6);
  background: var(--cor-papel);
  border-bottom: 1px solid var(--cor-borda);
}
.topo-sistema__marca { font-size: 1.3rem; color: var(--cor-texto); text-decoration: none; }
.topo-sistema__barra { margin-left: 1px; color: var(--cor-caneta); }

@media (max-width: 600px) {
  .topo-sistema { padding: 0 var(--espaco-4); }
}
</style>
