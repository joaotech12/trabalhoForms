<script setup>
// Menu "⋯" de cada formulário. Avisa qual ação foi escolhida; quem usa decide o que fazer.
import { onBeforeUnmount, ref } from 'vue';
import { ChartColumn, Copy, Ellipsis, Link, Trash2 } from 'lucide-vue-next';

defineProps({ titulo: { type: String, required: true } });
const emit = defineEmits(['escolher']);

const ACOES = [
  { valor: 'link', rotulo: 'Copiar link', icone: Link },
  { valor: 'respostas', rotulo: 'Ver respostas', icone: ChartColumn },
  { valor: 'duplicar', rotulo: 'Duplicar', icone: Copy },
  { valor: 'excluir', rotulo: 'Excluir', icone: Trash2, perigo: true },
];

const aberto = ref(false);
const raiz = ref(null);

// Fecha ao clicar fora do menu ou ao apertar Esc
const cliqueFora = (e) => !raiz.value?.contains(e.target) && fechar();
const teclaEsc = (e) => e.key === 'Escape' && fechar();

function abrir() {
  aberto.value = true;
  document.addEventListener('click', cliqueFora);
  document.addEventListener('keydown', teclaEsc);
}

function fechar() {
  aberto.value = false;
  document.removeEventListener('click', cliqueFora);
  document.removeEventListener('keydown', teclaEsc);
}

function escolher(valor) {
  fechar();
  emit('escolher', valor);
}

onBeforeUnmount(fechar);
</script>

<template>
  <div ref="raiz" class="menu">
    <button
      type="button"
      class="menu__botao"
      :aria-label="`Ações de ${titulo}`"
      aria-haspopup="menu"
      :aria-expanded="aberto"
      @click="aberto ? fechar() : abrir()"
    >
      <Ellipsis :size="18" aria-hidden="true" />
    </button>

    <ul v-if="aberto" class="menu__lista" role="menu">
      <li v-for="acao in ACOES" :key="acao.valor" role="none">
        <button
          type="button"
          role="menuitem"
          class="menu__item"
          :class="{ 'menu__item--perigo': acao.perigo }"
          @click="escolher(acao.valor)"
        >
          <component :is="acao.icone" :size="16" aria-hidden="true" />
          {{ acao.rotulo }}
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.menu { position: relative; }

.menu__botao {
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
.menu__botao:hover,
.menu__botao[aria-expanded='true'] { background: var(--cor-fundo-suave); color: var(--cor-texto); }

.menu__lista {
  position: absolute;
  top: calc(100% + var(--espaco-1));
  right: 0;
  z-index: 10;
  min-width: 180px;
  margin: 0;
  padding: var(--espaco-1);
  list-style: none;
  background: var(--cor-fundo);
  border-radius: var(--canto-grande);
  box-shadow: var(--sombra-flutuante);
}

.menu__item {
  display: flex;
  align-items: center;
  gap: var(--espaco-2);
  width: 100%;
  padding: var(--espaco-2) var(--espaco-3);
  border: 0;
  border-radius: var(--canto);
  background: transparent;
  color: var(--cor-texto);
  font: inherit;
  font-size: 0.9rem;
  text-align: left;
  cursor: pointer;
}
.menu__item:hover { background: var(--cor-fundo-suave); }
.menu__item--perigo { color: var(--cor-perigo); }
</style>
