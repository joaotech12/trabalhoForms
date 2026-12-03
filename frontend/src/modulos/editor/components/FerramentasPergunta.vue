<script setup>
// Ferramentas da pergunta selecionada: tipo, obrigatória, mover, duplicar e excluir.
import { computed } from 'vue';
import { ArrowDown, ArrowUp, Copy, Trash2 } from 'lucide-vue-next';
import { TIPOS_PERGUNTA } from '@/services/tipos';
import { iconeDoTipo } from '../iconesTipo';

const props = defineProps({
  pergunta: { type: Object, required: true },
  primeira: { type: Boolean, default: false },
  ultima: { type: Boolean, default: false },
});
const emit = defineEmits(['trocar-tipo', 'mover', 'duplicar', 'excluir']);

const GRUPOS = ['Texto', 'Escolha', 'Métricas'];
const IconeAtual = computed(() => iconeDoTipo(props.pergunta.tipo));
</script>

<template>
  <div class="ferramentas" role="toolbar" aria-label="Ferramentas da pergunta">
    <label class="ferramentas__tipo">
      <component :is="IconeAtual" :size="16" aria-hidden="true" />
      <span class="so-leitor">Tipo da pergunta</span>
      <select :value="pergunta.tipo" @change="emit('trocar-tipo', $event.target.value)">
        <optgroup v-for="grupo in GRUPOS" :key="grupo" :label="grupo">
          <option v-for="t in TIPOS_PERGUNTA.filter((t) => t.grupo === grupo)" :key="t.valor" :value="t.valor">
            {{ t.rotulo }}
          </option>
        </optgroup>
      </select>
    </label>

    <label class="ferramentas__chave">
      <input v-model="pergunta.obrigatoria" type="checkbox" role="switch" />
      Obrigatória
    </label>

    <span class="ferramentas__espaco"></span>

    <button type="button" class="ferramentas__botao" :disabled="primeira" aria-label="Subir" title="Subir" @click="emit('mover', -1)">
      <ArrowUp :size="16" aria-hidden="true" />
    </button>
    <button type="button" class="ferramentas__botao" :disabled="ultima" aria-label="Descer" title="Descer" @click="emit('mover', 1)">
      <ArrowDown :size="16" aria-hidden="true" />
    </button>
    <button type="button" class="ferramentas__botao" aria-label="Duplicar" title="Duplicar" @click="emit('duplicar')">
      <Copy :size="16" aria-hidden="true" />
    </button>
    <button type="button" class="ferramentas__botao ferramentas__botao--perigo" aria-label="Excluir" title="Excluir" @click="emit('excluir')">
      <Trash2 :size="16" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.ferramentas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--espaco-2);
  padding-top: var(--espaco-3);
  border-top: 1px dashed var(--cor-borda);
  font-size: 0.88rem;
}
.ferramentas__espaco { flex: 1; }

.ferramentas__tipo {
  display: inline-flex;
  align-items: center;
  gap: var(--espaco-2);
  padding: 0 var(--espaco-2);
  border: 1px solid var(--cor-borda);
  border-radius: var(--canto);
  background: var(--cor-fundo);
  color: var(--cor-texto-suave);
}
.ferramentas__tipo select {
  width: auto;
  padding: 6px 0;
  border: 0;
  background: transparent;
  color: var(--cor-texto);
  font: inherit;
  cursor: pointer;
}
.ferramentas__tipo select:focus { box-shadow: none; }
.ferramentas__tipo:focus-within { border-color: var(--cor-texto); }

/* Chave liga/desliga desenhada só com CSS a partir do checkbox */
.ferramentas__chave { display: inline-flex; align-items: center; gap: var(--espaco-2); color: var(--cor-texto); cursor: pointer; user-select: none; }
.ferramentas__chave input {
  appearance: none;
  position: relative;
  width: 30px;
  height: 18px;
  margin: 0;
  border-radius: 99px;
  background: var(--cor-borda);
  cursor: pointer;
  transition: background 0.2s;
}
.ferramentas__chave input::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--cor-fundo);
  transition: transform 0.2s;
}
.ferramentas__chave input:checked { background: var(--cor-texto); }
.ferramentas__chave input:checked::after { transform: translateX(12px); }
.ferramentas__chave input:focus-visible { outline: 2px solid var(--cor-texto); outline-offset: 2px; }

.ferramentas__botao {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: var(--canto);
  background: transparent;
  color: var(--cor-texto-suave);
  cursor: pointer;
}
.ferramentas__botao:hover:not(:disabled) { background: var(--cor-fundo-suave); color: var(--cor-texto); }
.ferramentas__botao:disabled { opacity: 0.35; cursor: default; }
.ferramentas__botao--perigo:hover:not(:disabled) { color: var(--cor-perigo); }
</style>
