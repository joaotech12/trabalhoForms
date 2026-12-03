<script setup>
// Mostra o formulário como quem responde vai ver, numa moldura de computador ou de celular.
// As respostas dadas aqui são só de teste: não são salvas.
import { ref } from 'vue';
import { Monitor, Smartphone } from 'lucide-vue-next';
import FormularioPublico from '@/components/FormularioPublico.vue';

defineProps({
  formulario: { type: Object, required: true },
  altura: { type: String, default: '70vh' },
});

const TELAS = [
  { valor: 'computador', rotulo: 'Computador', icone: Monitor },
  { valor: 'celular', rotulo: 'Celular', icone: Smartphone },
];
const tela = ref('computador');
</script>

<template>
  <div class="previa">
    <div class="previa__telas" role="group" aria-label="Tamanho da tela">
      <button
        v-for="t in TELAS"
        :key="t.valor"
        type="button"
        class="previa__tela"
        :aria-pressed="tela === t.valor"
        @click="tela = t.valor"
      >
        <component :is="t.icone" :size="16" aria-hidden="true" />
        {{ t.rotulo }}
      </button>
    </div>

    <div class="previa__moldura" :class="`previa__moldura--${tela}`" :style="{ height: altura }">
      <FormularioPublico :formulario="formulario" previa />
    </div>
  </div>
</template>

<style scoped>
.previa { display: flex; flex-direction: column; align-items: center; gap: var(--espaco-3); }

.previa__telas { display: flex; padding: 3px; border-radius: var(--canto); background: var(--cor-fundo-suave); }
.previa__tela {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px var(--espaco-3);
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--cor-texto-suave);
  font: inherit;
  font-size: 0.85rem;
  cursor: pointer;
}
.previa__tela[aria-pressed='true'] { background: var(--cor-fundo); color: var(--cor-texto); box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }

.previa__moldura {
  width: 100%;
  min-height: 420px;
  overflow: hidden;
  border: 1px solid var(--cor-borda);
  border-radius: var(--canto-grande);
  background: var(--cor-fundo);
  transition: width 0.3s;
}
.previa__moldura--celular { width: 375px; max-width: 100%; border: 8px solid var(--cor-texto); border-radius: 32px; }
</style>
