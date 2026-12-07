<script setup>
// Pizza no estilo do Google Forms (escolha única): [{ rotulo, valor }]
import { computed } from 'vue';

const props = defineProps({ itens: { type: Array, required: true } });

// Cores dos gráficos do Google Forms
const CORES = ['#4285f4', '#ea4335', '#fbbc04', '#34a853', '#ff6d01', '#46bdc6', '#7baaf7', '#f07b72'];

// Ponto no círculo (centro 50,50). fracao 0 = topo, sentido horário
function ponto(fracao, raio = 50) {
  const angulo = 2 * Math.PI * fracao - Math.PI / 2;
  return `${50 + raio * Math.cos(angulo)} ${50 + raio * Math.sin(angulo)}`;
}

const fatias = computed(() => {
  const total = props.itens.reduce((soma, i) => soma + i.valor, 0) || 1;
  let inicio = 0;
  return props.itens.map((item, i) => {
    const fracao = item.valor / total;
    const fatia = {
      ...item,
      fracao,
      cor: CORES[i % CORES.length],
      // Fatia = linha do centro até a borda, arco, e volta ao centro
      caminho: `M50 50 L${ponto(inicio)} A50 50 0 ${fracao > 0.5 ? 1 : 0} 1 ${ponto(inicio + fracao)} Z`,
      texto: ponto(inicio + fracao / 2, 32).split(' '),
    };
    inicio += fracao;
    return fatia;
  });
});
</script>

<template>
  <div class="pizza">
    <svg viewBox="0 0 100 100">
      <template v-for="f in fatias" :key="f.rotulo">
        <circle v-if="f.fracao > 0.999" cx="50" cy="50" r="50" :fill="f.cor" />
        <path v-else-if="f.fracao > 0" :d="f.caminho" :fill="f.cor" stroke="#fff" stroke-width="0.5" />
        <text v-if="f.fracao >= 0.06" :x="f.texto[0]" :y="f.texto[1]">{{ Math.round(f.fracao * 100) }}%</text>
      </template>
    </svg>
    <ul>
      <li v-for="f in fatias" :key="f.rotulo"><span :style="{ background: f.cor }"></span>{{ f.rotulo }}</li>
    </ul>
  </div>
</template>

<style scoped>
.pizza { display: flex; align-items: center; gap: 40px; flex-wrap: wrap; }
svg { width: 180px; height: 180px; }
text { fill: #fff; font-size: 6px; text-anchor: middle; dominant-baseline: middle; }
ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; font-size: 0.85rem; color: #202124; }
li { display: flex; align-items: center; gap: 8px; }
li span { width: 10px; height: 10px; border-radius: 50%; }
</style>
