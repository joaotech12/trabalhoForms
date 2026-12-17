<script setup>
// Desenho de como o campo vai aparecer para quem responde (só para ver; não dá para clicar).
// Os tipos com opções editáveis (única, múltipla, lista) usam o OpcoesPergunta.vue.
import { computed } from 'vue';
import { Frown, Laugh, Meh, Smile, SmilePlus } from 'lucide-vue-next';

const props = defineProps({ tipo: { type: String, required: true } });

const TEXTOS = {
  texto: 'Resposta curta',
  paragrafo: 'Resposta longa',
  email: 'nome@exemplo.com',
  numero: 'Um número',
  data: 'dd/mm/aaaa',
};
const ROSTOS = [Frown, Meh, Smile, SmilePlus, Laugh];

const textoDoCampo = computed(() => TEXTOS[props.tipo]);
</script>

<template>
  <div class="amostra" aria-hidden="true">
    <p v-if="textoDoCampo" class="amostra__linha" :class="{ 'amostra__linha--alta': tipo === 'paragrafo' }">
      {{ textoDoCampo }}
    </p>

    <div v-else-if="tipo === 'simnao'" class="amostra__fila">
      <span class="amostra__caixa amostra__caixa--larga">Sim</span>
      <span class="amostra__caixa amostra__caixa--larga">Não</span>
    </div>

    <div v-else-if="tipo === 'nps'" class="amostra__fila">
      <span v-for="n in 11" :key="n" class="amostra__caixa">{{ n - 1 }}</span>
    </div>

    <div v-else-if="tipo === 'csat'" class="amostra__fila">
      <span v-for="(Rosto, i) in ROSTOS" :key="i" class="amostra__caixa amostra__caixa--larga">
        <component :is="Rosto" :size="20" />
      </span>
    </div>
  </div>
</template>

<style scoped>
.amostra { pointer-events: none; user-select: none; }

.amostra__linha {
  max-width: 360px;
  margin: 0;
  padding-bottom: var(--espaco-2);
  border-bottom: 1.5px dashed var(--cor-borda);
  color: var(--cor-texto-suave);
  opacity: 0.7;
}
.amostra__linha--alta { min-height: 64px; }

.amostra__fila { display: flex; flex-wrap: wrap; gap: var(--espaco-1); }
.amostra__caixa {
  display: grid;
  place-items: center;
  min-width: 34px;
  height: 34px;
  border: 1.5px solid var(--cor-borda);
  border-radius: var(--canto);
  color: var(--cor-texto-suave);
  font-size: 0.9rem;
}
.amostra__caixa--larga { min-width: 64px; }
</style>
