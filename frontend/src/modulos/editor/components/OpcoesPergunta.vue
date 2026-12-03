<script setup>
// Opções de escolha única, múltipla e lista, editadas no próprio lugar.
// Enter cria a próxima opção, Backspace numa opção vazia apaga, colar várias linhas cria várias opções.
import { computed, nextTick, ref } from 'vue';
import { Plus, X } from 'lucide-vue-next';

const props = defineProps({ pergunta: { type: Object, required: true } });
const opcoes = computed(() => props.pergunta.opcoes);
const campos = ref([]);

const repetidas = computed(() => {
  const chaves = opcoes.value.map((o) => o.trim().toLowerCase()).filter(Boolean);
  return chaves.length !== new Set(chaves).size;
});

async function focar(i) {
  await nextTick();
  campos.value[i]?.focus();
}

function adicionar(depois = opcoes.value.length - 1) {
  opcoes.value.splice(depois + 1, 0, '');
  focar(depois + 1);
}

function remover(i) {
  if (opcoes.value.length <= 1) return;
  opcoes.value.splice(i, 1);
  focar(Math.max(0, i - 1));
}

function apagarSeVazia(evento, i) {
  if (opcoes.value[i] !== '') return;
  evento.preventDefault();
  remover(i);
}

// Colou uma lista (uma opção por linha)? Cada linha vira uma opção
function colar(evento, i) {
  const linhas = evento.clipboardData.getData('text').split('\n').map((l) => l.trim()).filter(Boolean);
  if (linhas.length < 2) return;
  evento.preventDefault();
  opcoes.value.splice(i, opcoes.value[i] ? 0 : 1, ...linhas);
}
</script>

<template>
  <div class="opcoes">
    <ul class="opcoes__lista">
      <li v-for="(opcao, i) in opcoes" :key="i" class="opcoes__item">
        <span v-if="pergunta.tipo === 'lista'" class="opcoes__numero" aria-hidden="true">{{ i + 1 }}.</span>
        <span v-else class="opcoes__marcador" :class="{ 'opcoes__marcador--quadrado': pergunta.tipo === 'multipla' }" aria-hidden="true"></span>
        <input
          :ref="(el) => (campos[i] = el)"
          v-model="opcoes[i]"
          class="opcoes__campo"
          :placeholder="`Opção ${i + 1}`"
          maxlength="200"
          :aria-label="`Opção ${i + 1}`"
          @keydown.enter.prevent="adicionar(i)"
          @keydown.backspace="apagarSeVazia($event, i)"
          @paste="colar($event, i)"
        />
        <button type="button" class="opcoes__remover" :disabled="opcoes.length <= 1" aria-label="Remover opção" @click="remover(i)">
          <X :size="14" aria-hidden="true" />
        </button>
      </li>
    </ul>

    <button type="button" class="opcoes__adicionar" @click="adicionar()">
      <Plus :size="14" aria-hidden="true" />
      Adicionar opção
    </button>
    <p v-if="repetidas" class="opcoes__aviso">Há opções repetidas.</p>
  </div>
</template>

<style scoped>
.opcoes { display: flex; flex-direction: column; gap: var(--espaco-1); }
.opcoes__lista { display: flex; flex-direction: column; gap: var(--espaco-1); margin: 0; padding: 0; list-style: none; }

.opcoes__item {
  display: flex;
  align-items: center;
  gap: var(--espaco-3);
  padding: var(--espaco-1) var(--espaco-2);
  border-radius: var(--canto);
}
.opcoes__item:hover,
.opcoes__item:focus-within { background: var(--cor-fundo-suave); }

.opcoes__marcador { flex: none; width: 16px; height: 16px; border: 1.5px solid var(--cor-texto-suave); border-radius: 50%; }
.opcoes__marcador--quadrado { border-radius: 4px; }
.opcoes__numero { flex: none; width: 16px; color: var(--cor-texto-suave); font-size: 0.85rem; }

.opcoes__campo { flex: 1; padding: 2px 0; border: 0; background: transparent; color: var(--cor-texto); font: inherit; }
.opcoes__campo:focus { outline: none; box-shadow: none; }
.opcoes__campo::placeholder { color: var(--cor-texto-suave); opacity: 0.6; }

.opcoes__remover {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--cor-texto-suave);
  cursor: pointer;
  opacity: 0;
}
.opcoes__item:hover .opcoes__remover,
.opcoes__item:focus-within .opcoes__remover { opacity: 1; }
.opcoes__remover:hover { background: var(--cor-borda); color: var(--cor-texto); }
.opcoes__remover:disabled { visibility: hidden; }

.opcoes__adicionar {
  display: inline-flex;
  align-items: center;
  gap: var(--espaco-2);
  width: fit-content;
  padding: var(--espaco-1) var(--espaco-2);
  border: 0;
  border-radius: var(--canto);
  background: transparent;
  color: var(--cor-texto-suave);
  font: inherit;
  font-size: 0.9rem;
  cursor: pointer;
}
.opcoes__adicionar:hover { background: var(--cor-fundo-suave); color: var(--cor-texto); }

.opcoes__aviso { margin: 0; color: var(--cor-caneta); font-size: 0.85rem; }

/* No celular não há "passar o mouse": o botão de remover fica sempre visível */
@media (hover: none) {
  .opcoes__remover { opacity: 1; }
}
</style>
