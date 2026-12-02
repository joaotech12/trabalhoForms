<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { avisos, fecharAviso } from '@/services/avisos';

const rota = useRoute();
const publico = computed(() => rota.meta.publico);
</script>

<template>
  <header v-if="!publico" class="cabecalho">
    <RouterLink to="/" class="cabecalho__marca">
      <span class="cabecalho__logo" aria-hidden="true"></span>
      Formulado
    </RouterLink>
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
/* Topo do sistema: só a marca, como no Tally (53px de altura: o editor conta com isso) */
.cabecalho {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  height: 53px;
  padding: 0 var(--espaco-6);
  background: var(--cor-fundo);
  border-bottom: 1px solid var(--cor-borda);
}
.cabecalho__marca {
  display: flex;
  align-items: center;
  gap: var(--espaco-2);
  color: var(--cor-texto);
  font-weight: 600;
  text-decoration: none;
}
.cabecalho__logo { width: 18px; height: 18px; border-radius: 5px; background: var(--cor-destaque); }

@media (max-width: 600px) {
  .cabecalho { padding: 0 var(--espaco-4); }
}
</style>
