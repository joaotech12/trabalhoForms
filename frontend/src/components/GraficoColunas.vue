<script setup>
// Colunas em pé no estilo do Google Forms (escalas, como NPS 0-10 e estrelas 1-5): [{ rotulo, valor }]
import { computed } from 'vue';

const props = defineProps({
  itens: { type: Array, required: true },
  cor: { type: String, default: '#4285f4' },
});

const maior = computed(() => Math.max(1, ...props.itens.map((i) => i.valor)));
</script>

<template>
  <div>
    <!-- Linha 1: as colunas, com a quantidade em cima -->
    <div class="linha barras">
      <div v-for="item in itens" :key="item.rotulo" class="celula">
        <small>{{ item.valor || '' }}</small>
        <div class="barra" :style="{ height: (item.valor / maior) * 140 + 'px', background: cor }"></div>
      </div>
    </div>
    <!-- Linha 2: o nome de cada coluna, embaixo do eixo -->
    <div class="linha">
      <span v-for="item in itens" :key="item.rotulo" class="celula">{{ item.rotulo }}</span>
    </div>
  </div>
</template>

<style scoped>
.linha { display: flex; gap: 8px; }
.barras { align-items: flex-end; height: 170px; border-bottom: 1px solid #dadce0; }
.celula { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; }
.barra { width: 100%; max-width: 48px; transition: height 0.4s; }
small { font-size: 0.75rem; color: #5f6368; }
span.celula { font-size: 0.8rem; color: #5f6368; padding-top: 6px; }
</style>
