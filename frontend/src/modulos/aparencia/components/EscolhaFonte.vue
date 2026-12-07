<script setup>
// Escolha da fonte do texto: cada opção já aparece escrita com a própria fonte
import { onMounted } from 'vue';
import { carregarFonte } from '@/services/tema';
import { FONTES } from '../catalogo';

const fonte = defineModel({ type: String, default: '' });

onMounted(() => FONTES.forEach((f) => carregarFonte(f.nome)));
</script>

<template>
  <fieldset class="ajuste">
    <legend class="ajuste__rotulo">Fonte</legend>
    <div class="fontes">
      <label v-for="f in FONTES" :key="f.nome" class="fonte" :title="f.jeito">
        <input v-model="fonte" type="radio" name="fonte-do-texto" :value="f.nome" class="so-leitor" />
        <span class="fonte__letras" :style="{ fontFamily: `'${f.nome}', serif` }" aria-hidden="true">Aa</span>
        <span class="fonte__nome">{{ f.nome }}</span>
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.fontes { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--espaco-2); }
.fonte {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: var(--espaco-2) var(--espaco-1);
  border: 1px solid var(--cor-borda);
  border-radius: var(--canto);
  background: var(--cor-fundo);
  cursor: pointer;
}
.fonte:hover { background: var(--cor-fundo-suave); }
.fonte:has(input:checked) { border-color: var(--cor-texto); box-shadow: inset 0 0 0 1px var(--cor-texto); }
.fonte:has(input:focus-visible) { outline: 2px solid var(--cor-caneta); outline-offset: 2px; }
.fonte__letras { font-size: 1.4rem; line-height: 1.2; }
.fonte__nome { max-width: 100%; overflow: hidden; font-size: 0.72rem; color: var(--cor-texto-suave); text-overflow: ellipsis; white-space: nowrap; }

@media (max-width: 520px) {
  .fontes { grid-template-columns: repeat(2, 1fr); }
}
</style>
