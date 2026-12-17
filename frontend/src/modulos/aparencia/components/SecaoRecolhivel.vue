<script setup>
// Seção que abre e fecha (usa <details>, que o navegador já sabe abrir com teclado)
import { ChevronDown } from 'lucide-vue-next';

defineProps({
  titulo: { type: String, required: true },
  resumo: { type: String, default: '' },
});
</script>

<template>
  <details class="secao">
    <summary class="secao__cabeca">
      <span class="secao__textos">
        <span class="secao__titulo">{{ titulo }}</span>
        <small class="secao__resumo">{{ resumo }}</small>
      </span>
      <ChevronDown class="secao__seta" :size="18" aria-hidden="true" />
    </summary>
    <div class="secao__conteudo">
      <slot />
    </div>
  </details>
</template>

<style scoped>
.secao { border-top: 1px solid var(--cor-borda); }
.secao__cabeca {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--espaco-3);
  padding: var(--espaco-4) 0;
  list-style: none;
  cursor: pointer;
}
.secao__cabeca::-webkit-details-marker { display: none; }
.secao__cabeca:focus-visible { outline: 2px solid var(--cor-texto); outline-offset: 2px; border-radius: var(--canto); }
.secao__textos { display: flex; flex-direction: column; }
.secao__titulo { font-weight: 600; }
.secao__resumo { color: var(--cor-texto-suave); font-size: 0.82rem; }
.secao__seta { flex: none; color: var(--cor-texto-suave); transition: transform 0.2s; }
.secao[open] .secao__seta { transform: rotate(180deg); }
.secao__conteudo { display: flex; flex-direction: column; gap: var(--espaco-4); padding-bottom: var(--espaco-6); }
</style>
