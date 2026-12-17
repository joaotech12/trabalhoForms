<script setup>
// Janela modal padrão do Formulado, feita com o <dialog> do HTML
// (ele já cuida do Esc, do foco e do fundo escuro). Quem usa chama abrir() e fechar().
import { ref, useId } from 'vue';
import { X } from 'lucide-vue-next';

defineProps({
  titulo: { type: String, required: true },
  largura: { type: String, default: '560px' },
});
const emit = defineEmits(['fechou']);

const janela = ref(null);
const idTitulo = useId(); // liga o título à janela para o leitor de tela

const abrir = () => janela.value.showModal();
const fechar = () => janela.value.close();
defineExpose({ abrir, fechar });

// Clicar no fundo escuro (fora da caixa) também fecha
function cliqueNoFundo(e) {
  if (e.target === janela.value) fechar();
}
</script>

<template>
  <dialog
    ref="janela"
    class="janela"
    :style="{ '--largura': largura }"
    :aria-labelledby="idTitulo"
    @click="cliqueNoFundo"
    @close="emit('fechou')"
  >
    <div class="janela__caixa">
      <header class="janela__topo">
        <h2 :id="idTitulo" class="titulo-formulado">{{ titulo }}</h2>
        <slot name="topo" />
        <button type="button" class="janela__fechar" aria-label="Fechar" @click="fechar">
          <X :size="18" aria-hidden="true" />
        </button>
      </header>
      <slot />
    </div>
  </dialog>
</template>

<style scoped>
.janela {
  width: min(var(--largura), calc(100% - 2 * var(--espaco-4)));
  max-height: 90vh;
  padding: 0;
  border: 0;
  border-radius: var(--canto-grande);
  box-shadow: var(--sombra-flutuante);
  background: var(--cor-papel);
  color: var(--cor-texto);
}
.janela::backdrop { background: rgb(31 27 22 / 0.35); }

.janela__caixa { display: flex; flex-direction: column; gap: var(--espaco-4); padding: var(--espaco-6); }
.janela__topo { display: flex; align-items: center; gap: var(--espaco-4); }
.janela__topo h2 { flex: 1; font-size: 1.5rem; }

.janela__fechar {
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
.janela__fechar:hover { background: var(--cor-fundo-suave); color: var(--cor-texto); }
</style>
