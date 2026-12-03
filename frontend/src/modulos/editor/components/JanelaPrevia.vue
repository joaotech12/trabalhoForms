<script setup>
// Janela "Pré-visualizar". A prévia só é montada com a janela aberta,
// então cada vez que abre o formulário começa do zero.
import { ref } from 'vue';
import Janela from '@/comum/components/Janela.vue';
import PreviaFormulario from './PreviaFormulario.vue';

defineProps({ formulario: { type: Object, required: true } });

const janela = ref(null);
const aberta = ref(false);

defineExpose({
  abrir() {
    aberta.value = true;
    janela.value.abrir();
  },
});
</script>

<template>
  <Janela ref="janela" titulo="Pré-visualização" largura="1100px" @fechou="aberta = false">
    <PreviaFormulario v-if="aberta" :formulario="formulario" />
  </Janela>
</template>
