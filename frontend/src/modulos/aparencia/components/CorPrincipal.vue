<script setup>
// Cor principal: uma das sugeridas ou qualquer outra. Fundo, texto e campos são calculados a partir dela.
import { computed } from 'vue';
import { Plus } from 'lucide-vue-next';
import { CORES_SUGERIDAS } from '../catalogo';

const props = defineProps({ cor: { type: String, required: true } });
const emit = defineEmits(['trocar']);

const corPropria = computed(() => !CORES_SUGERIDAS.includes(props.cor));
</script>

<template>
  <fieldset class="ajuste">
    <legend class="ajuste__rotulo">Cor principal</legend>
    <div class="cores">
      <button
        v-for="c in CORES_SUGERIDAS"
        :key="c"
        type="button"
        class="cores__bolinha"
        :style="{ background: c }"
        :aria-pressed="cor === c"
        :aria-label="`Usar a cor ${c}`"
        @click="emit('trocar', c)"
      ></button>

      <!-- Outra cor: o círculo abre o seletor de cores do navegador -->
      <label class="cores__bolinha cores__outra" :class="{ 'cores__outra--escolhida': corPropria }" :style="corPropria ? { background: cor } : {}" title="Outra cor">
        <Plus v-if="!corPropria" :size="16" aria-hidden="true" />
        <span class="so-leitor">Escolher outra cor</span>
        <input type="color" class="so-leitor" :value="cor" @input="emit('trocar', $event.target.value)" />
      </label>
    </div>
    <p class="ajuste__dica">O fundo, o texto e os campos combinam sozinhos com ela. Dá para mudar cada um em "Avançado".</p>
  </fieldset>
</template>

<style scoped>
.cores { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
.cores__bolinha {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 2px solid var(--cor-papel);
  border-radius: 50%;
  box-shadow: 0 0 0 1px var(--cor-borda);
  cursor: pointer;
  transition: transform 0.15s;
}
.cores__bolinha:hover { transform: scale(1.1); }
.cores__bolinha[aria-pressed='true'],
.cores__outra--escolhida { box-shadow: 0 0 0 2px var(--cor-texto); }
.cores__bolinha:focus-visible,
.cores__outra:has(input:focus-visible) { outline: 2px solid var(--cor-caneta); outline-offset: 2px; }
.cores__outra { position: relative; background: var(--cor-fundo); color: var(--cor-texto-suave); }
</style>
