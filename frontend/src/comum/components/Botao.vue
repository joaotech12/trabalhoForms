<script setup>
// Botão padrão do Formulado.
// variante: "principal" (preto), "secundario" (com borda) ou "fantasma" (sem borda)
defineProps({ variante: { type: String, default: 'secundario' } });
</script>

<template>
  <button type="button" class="botao-base" :class="`botao-base--${variante}`">
    <slot />
  </button>
</template>

<style scoped>
.botao-base {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--espaco-2);
  min-height: 36px;
  padding: 0 var(--espaco-4);
  border: 1px solid transparent;
  border-radius: var(--canto);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s, opacity 0.15s;
}
.botao-base:focus-visible { outline: 2px solid var(--cor-destaque); outline-offset: 2px; }
.botao-base:disabled { opacity: 0.5; cursor: not-allowed; }

.botao-base--principal { background: var(--cor-destaque); color: var(--cor-sobre-destaque); }
.botao-base--principal:hover { opacity: 0.85; }

.botao-base--secundario { background: var(--cor-fundo); border-color: var(--cor-borda); color: var(--cor-texto); }
.botao-base--secundario:hover { background: var(--cor-fundo-suave); }

.botao-base--fantasma { background: transparent; color: var(--cor-texto-suave); }
.botao-base--fantasma:hover { background: var(--cor-fundo-suave); color: var(--cor-texto); }
</style>
