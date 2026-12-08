<script setup>
// Escolha entre poucas opções (ex.: Pequeno · Normal · Grande), feita com botões de rádio.
// opcoes: [{ valor, rotulo }]
const valor = defineModel({ type: [String, Number], default: '' });
defineProps({
  rotulo: { type: String, required: true },
  opcoes: { type: Array, required: true },
});

const nome = `grupo-${Math.random().toString(36).slice(2, 8)}`;
</script>

<template>
  <fieldset class="ajuste">
    <legend class="ajuste__rotulo">{{ rotulo }}</legend>
    <div class="grupo">
      <label v-for="o in opcoes" :key="o.valor" class="grupo__opcao">
        <input v-model="valor" type="radio" :name="nome" :value="o.valor" class="so-leitor" />
        {{ o.rotulo }}
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.grupo { display: flex; padding: 3px; border-radius: var(--canto); background: var(--cor-fundo-suave); }
.grupo__opcao {
  flex: 1;
  padding: 6px var(--espaco-2);
  border-radius: 7px;
  color: var(--cor-texto-suave);
  font-size: 0.85rem;
  text-align: center;
  cursor: pointer;
}
.grupo__opcao:hover { color: var(--cor-texto); }
.grupo__opcao:has(input:checked) { background: var(--cor-fundo); color: var(--cor-texto); box-shadow: 0 1px 3px rgb(31 27 22 / 0.1); }
.grupo__opcao:has(input:focus-visible) { outline: 2px solid var(--cor-texto); }
</style>
