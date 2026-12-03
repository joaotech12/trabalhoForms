<script setup>
// Aba "Editar": descrição e lista de perguntas (arrastar, duplicar, excluir, adicionar).
// Ainda usa os componentes antigos; vira a página estilo Tally na próxima parte.
import { computed, ref } from 'vue';
import EditorPergunta from '@/components/EditorPergunta.vue';
import { avisar } from '@/services/avisos';
import { TIPOS_PERGUNTA, gerarId, novaPergunta } from '@/services/tipos';

const props = defineProps({ formulario: { type: Object, required: true } });
const selecionada = defineModel('selecionada', { type: String, default: null });

const perguntas = computed(() => props.formulario.perguntas);
const mostrarTipos = ref(false);
const segurando = ref(null); // id da pergunta cuja alça ⠿ foi pressionada
const arrastando = ref(null);
const alvoArraste = ref(null);

function adicionar(tipo) {
  const nova = novaPergunta(tipo);
  const i = perguntas.value.findIndex((p) => p.id === selecionada.value);
  perguntas.value.splice(i >= 0 ? i + 1 : perguntas.value.length, 0, nova);
  selecionada.value = nova.id;
  mostrarTipos.value = false;
  setTimeout(() => document.getElementById(`editor-${nova.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
}

function duplicar(i) {
  const copia = JSON.parse(JSON.stringify(perguntas.value[i]));
  copia.id = gerarId();
  copia.titulo = copia.titulo ? `${copia.titulo} (cópia)` : '';
  perguntas.value.splice(i + 1, 0, copia);
  selecionada.value = copia.id;
}

function excluir(i) {
  const [removida] = perguntas.value.splice(i, 1);
  if (props.formulario.perguntaRamificacao === removida.id) props.formulario.perguntaRamificacao = null;
  if (selecionada.value === removida.id) selecionada.value = perguntas.value[Math.max(0, i - 1)]?.id ?? null;
  limparCondicoes();
}

function mover(de, para) {
  if (para < 0 || para >= perguntas.value.length || de === para) return;
  const [item] = perguntas.value.splice(de, 1);
  perguntas.value.splice(para, 0, item);
  limparCondicoes();
}

// Condições só podem olhar para perguntas anteriores: depois de mover/excluir, remove as que ficaram inválidas
function limparCondicoes() {
  const vistas = new Set();
  let removidas = 0;
  for (const p of perguntas.value) {
    const antes = (p.condicoes ?? []).length;
    p.condicoes = (p.condicoes ?? []).filter((c) => vistas.has(c.perguntaId));
    removidas += antes - p.condicoes.length;
    vistas.add(p.id);
  }
  if (removidas) avisar(`${removidas} condição(ões) removida(s): elas dependiam de perguntas que agora vêm depois.`, 'info', 6000);
}

// Arrastar e soltar (só começa pela alça ⠿)
function comecarArraste(evento, i) {
  arrastando.value = i;
  evento.dataTransfer.effectAllowed = 'move';
}
function soltar(i) {
  if (arrastando.value !== null) mover(arrastando.value, i);
  terminarArraste();
}
function terminarArraste() {
  arrastando.value = null;
  alvoArraste.value = null;
  segurando.value = null;
}
</script>

<template>
  <section class="aba-editar" aria-label="Perguntas">
    <label class="campo">
      <span>Descrição (aparece no início)</span>
      <textarea v-model="formulario.descricao" rows="2" placeholder="Ex.: Leva menos de 2 minutos."></textarea>
    </label>

    <TransitionGroup name="mover" tag="div" class="perguntas">
      <div
        v-for="(p, i) in perguntas"
        :id="`editor-${p.id}`"
        :key="p.id"
        class="item-arrastavel"
        :class="{ alvo: alvoArraste === i && arrastando !== i, arrastando: arrastando === i }"
        :draggable="segurando === p.id"
        @dragstart="comecarArraste($event, i)"
        @dragover.prevent="alvoArraste = i"
        @drop.prevent="soltar(i)"
        @dragend="terminarArraste"
        @mouseup="segurando = null"
      >
        <EditorPergunta
          :pergunta="p"
          :indice="i"
          :total="perguntas.length"
          :anteriores="perguntas.slice(0, i)"
          :selecionada="selecionada === p.id"
          @selecionar="selecionada = p.id"
          @segurar="segurando = p.id"
          @mover="mover(i, i + $event)"
          @duplicar="duplicar(i)"
          @excluir="excluir(i)"
        />
      </div>
    </TransitionGroup>

    <div class="adicionar">
      <button type="button" class="botao primario" @click="mostrarTipos = !mostrarTipos">+ Adicionar pergunta</button>
      <div v-if="mostrarTipos" class="tipos">
        <button v-for="t in TIPOS_PERGUNTA" :key="t.valor" type="button" class="tipo" @click="adicionar(t.valor)">
          <span>{{ t.icone }}</span>{{ t.rotulo }}
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.aba-editar,
.perguntas { display: flex; flex-direction: column; gap: 10px; }
.item-arrastavel { border-radius: var(--raio); transition: opacity 0.2s; }
.item-arrastavel.arrastando { opacity: 0.4; }
.item-arrastavel.alvo { box-shadow: 0 -3px 0 var(--cor-texto); }
.mover-move { transition: transform 0.25s ease; }
.mover-enter-active,
.mover-leave-active { transition: all 0.25s ease; }
.mover-enter-from,
.mover-leave-to { opacity: 0; transform: translateY(-8px); }

.adicionar { display: flex; flex-direction: column; gap: 10px; align-items: flex-start; margin-top: 4px; }
.tipos { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 6px; width: 100%; }
.tipo { display: flex; align-items: center; gap: 8px; padding: 10px; border: 1px solid var(--cor-borda); background: #fff; border-radius: 9px; font: inherit; font-size: 0.88rem; cursor: pointer; text-align: left; }
.tipo:hover { border-color: var(--cor-texto); }
.tipo span { width: 24px; height: 24px; display: grid; place-items: center; background: var(--cor-fundo-suave); border-radius: 6px; font-weight: 700; flex: none; }
</style>
