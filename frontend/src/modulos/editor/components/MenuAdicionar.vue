<script setup>
// Botão "Adicionar pergunta" que abre os tipos agrupados. Fecha ao escolher, com Esc ou clicando fora.
// "compacto" vira só um "+" redondo, usado entre as perguntas.
import { onBeforeUnmount, ref, watch } from 'vue';
import { Plus } from 'lucide-vue-next';
import { TIPOS_PERGUNTA } from '@/services/tipos';
import { iconeDoTipo } from '../iconesTipo';

defineProps({ compacto: { type: Boolean, default: false } });
const emit = defineEmits(['escolher']);

const GRUPOS = ['Texto', 'Escolha', 'Métricas'];
const aberto = ref(false);
const menu = ref(null);

function escolher(tipo) {
  aberto.value = false;
  emit('escolher', tipo);
}

function fecharFora(evento) {
  if (!menu.value?.contains(evento.target)) aberto.value = false;
}
function fecharEsc(evento) {
  if (evento.key === 'Escape') aberto.value = false;
}

// Só escuta cliques e teclas enquanto o menu está aberto.
// O clique é ouvido na "captura" (true) para funcionar mesmo quando outro botão usa .stop
watch(aberto, (sim) => {
  const acao = sim ? 'addEventListener' : 'removeEventListener';
  document[acao]('click', fecharFora, true);
  document[acao]('keydown', fecharEsc);
});
onBeforeUnmount(() => (aberto.value = false));
</script>

<template>
  <div ref="menu" class="adicionar" :class="{ 'adicionar--compacto': compacto }">
    <button
      type="button"
      class="adicionar__botao"
      :aria-expanded="aberto"
      :aria-label="compacto ? 'Inserir pergunta aqui' : null"
      :title="compacto ? 'Inserir pergunta aqui' : null"
      @click.stop="aberto = !aberto"
    >
      <Plus :size="16" aria-hidden="true" />
      <template v-if="!compacto">Adicionar pergunta</template>
    </button>

    <div v-if="aberto" class="adicionar__painel">
      <section v-for="grupo in GRUPOS" :key="grupo" class="adicionar__grupo">
        <h3 class="adicionar__titulo">{{ grupo }}</h3>
        <ul class="adicionar__tipos">
          <li v-for="t in TIPOS_PERGUNTA.filter((t) => t.grupo === grupo)" :key="t.valor">
            <button type="button" class="adicionar__tipo" @click="escolher(t.valor)">
              <component :is="iconeDoTipo(t.valor)" :size="16" aria-hidden="true" />
              {{ t.rotulo }}
            </button>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.adicionar { position: relative; padding-left: calc(28px + var(--espaco-6)); }

.adicionar__botao {
  display: inline-flex;
  align-items: center;
  gap: var(--espaco-2);
  padding: var(--espaco-2) var(--espaco-3);
  border: 1.5px dashed var(--cor-borda);
  border-radius: var(--canto);
  background: transparent;
  color: var(--cor-texto-suave);
  font: inherit;
  font-weight: 500;
  cursor: pointer;
}
.adicionar__botao:hover,
.adicionar__botao[aria-expanded='true'] { border-color: var(--cor-texto); color: var(--cor-texto); }

.adicionar--compacto { padding-left: 0; }
.adicionar--compacto .adicionar__botao {
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1px solid var(--cor-borda);
  border-radius: 50%;
  background: var(--cor-fundo);
}
.adicionar--compacto .adicionar__botao:hover,
.adicionar--compacto .adicionar__botao[aria-expanded='true'] { border-color: var(--cor-caneta); color: var(--cor-caneta); }

.adicionar__painel {
  position: absolute;
  z-index: 10;
  top: calc(100% + var(--espaco-2));
  display: grid;
  grid-template-columns: repeat(3, minmax(150px, 1fr));
  gap: var(--espaco-4);
  padding: var(--espaco-4);
  border-radius: var(--canto-grande);
  background: var(--cor-fundo);
  box-shadow: var(--sombra-flutuante);
}

.adicionar__titulo {
  margin: 0 0 var(--espaco-2);
  color: var(--cor-texto-suave);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.adicionar__tipos { margin: 0; padding: 0; list-style: none; }

.adicionar__tipo {
  display: flex;
  align-items: center;
  gap: var(--espaco-2);
  width: 100%;
  padding: 6px var(--espaco-2);
  border: 0;
  border-radius: var(--canto);
  background: transparent;
  color: var(--cor-texto);
  font: inherit;
  font-size: 0.9rem;
  text-align: left;
  cursor: pointer;
}
.adicionar__tipo:hover,
.adicionar__tipo:focus-visible { background: var(--cor-fundo-suave); outline: none; }

@media (max-width: 600px) {
  .adicionar { padding-left: 0; }
  .adicionar__painel { position: static; margin-top: var(--espaco-2); grid-template-columns: 1fr 1fr; }
  .adicionar--compacto .adicionar__painel { position: absolute; width: calc(100vw - var(--espaco-12)); }
}
</style>
