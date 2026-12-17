<script setup>

import { nextTick, onMounted, ref, watch } from 'vue';

const texto = defineModel({ type: String, default: '' });
const props = defineProps({ umaLinha: { type: Boolean, default: false } });
const emit = defineEmits(['enter']);
const campo = ref(null);

function ajustarAltura() {
  const el = campo.value;
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight}px`;
}

function aoTeclar(evento) {
  if (props.umaLinha && evento.key === 'Enter') {
    evento.preventDefault();
    emit('enter');
  }
}

watch(texto, (valor) => {
  if (props.umaLinha && valor.includes('\n')) texto.value = valor.replace(/\s*\n\s*/g, ' ');
  nextTick(ajustarAltura);
});
onMounted(ajustarAltura);

defineExpose({ focar: () => campo.value?.focus() });
</script>

<template>
  <textarea ref="campo" v-model="texto" class="texto-livre" rows="1" @keydown="aoTeclar"></textarea>
</template>

<style scoped>
.texto-livre {
  display: block;
  width: 100%;
  min-height: 0;
  padding: 0;
  overflow: hidden;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: inherit;
  resize: none;
}
.texto-livre:focus { outline: none; box-shadow: none; }
.texto-livre::placeholder { color: var(--cor-texto-suave); opacity: 0.6; }
</style>
