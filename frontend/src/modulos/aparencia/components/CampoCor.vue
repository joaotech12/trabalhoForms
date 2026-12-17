<script setup>
// Uma cor: o seletor do navegador e o código (#rrggbb) ao lado, para quem já sabe a cor da marca
const cor = defineModel({ type: String, default: '#000000' });
defineProps({ rotulo: { type: String, required: true } });

// Só aceita o código completo; se estiver errado, volta para a cor atual
function digitar(evento) {
  const codigo = evento.target.value.trim();
  if (/^#[0-9a-f]{6}$/i.test(codigo)) cor.value = codigo.toLowerCase();
  else evento.target.value = cor.value;
}
</script>

<template>
  <div class="ajuste">
    <span class="ajuste__rotulo">{{ rotulo }}</span>
    <div class="cor">
      <input v-model="cor" type="color" class="cor__amostra" :aria-label="rotulo" />
      <input :value="cor" class="ajuste__entrada cor__codigo" maxlength="7" spellcheck="false" :aria-label="`${rotulo}, código da cor`" @change="digitar" />
    </div>
  </div>
</template>

<style scoped>
.cor { display: flex; gap: var(--espaco-2); }
.cor__amostra { width: 38px; height: 38px; padding: 2px; border: 1px solid var(--cor-borda); border-radius: var(--canto); background: var(--cor-fundo); cursor: pointer; }
.cor__codigo { font-family: ui-monospace, monospace; text-transform: lowercase; }
</style>
