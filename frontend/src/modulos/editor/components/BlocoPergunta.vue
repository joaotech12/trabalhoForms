<script setup>
// Uma pergunta na página do editor: enunciado, descrição e opções são escritos no próprio lugar.
// As ferramentas (tipo, obrigatória, mover...) e a lógica aparecem só na pergunta selecionada.
import { computed, nextTick, ref, watch } from 'vue';
import { CornerDownRight, GripVertical } from 'lucide-vue-next';
import TextoLivre from '@/comum/components/TextoLivre.vue';
import { temOpcoesEditaveis } from '@/services/tipos';
import { descreverRegra } from '../condicoes';
import AmostraResposta from './AmostraResposta.vue';
import FerramentasPergunta from './FerramentasPergunta.vue';
import MenuAdicionar from './MenuAdicionar.vue';
import OpcoesPergunta from './OpcoesPergunta.vue';
import RegrasPergunta from './RegrasPergunta.vue';

const props = defineProps({
  pergunta: { type: Object, required: true },
  numero: { type: Number, required: true },
  total: { type: Number, required: true },
  anteriores: { type: Array, default: () => [] },
  selecionada: { type: Boolean, default: false },
});
const emit = defineEmits(['selecionar', 'trocar-tipo', 'mover', 'duplicar', 'excluir', 'inserir']);

const enunciado = ref(null);
const regra = computed(() => descreverRegra(props.pergunta, props.anteriores));

// Pergunta nova (selecionada e sem enunciado): o cursor já vai para o enunciado
watch(
  () => props.selecionada,
  async (sim) => {
    if (!sim || props.pergunta.titulo) return;
    await nextTick();
    enunciado.value?.focar();
  },
  { immediate: true },
);
</script>

<template>
  <li :id="`pergunta-${pergunta.id}`" class="bloco" :class="{ 'bloco--selecionado': selecionada }" @focusin="emit('selecionar')" @click="emit('selecionar')">
    <!-- A alça de arrastar ocupa o lugar do número; pelo teclado, usam-se as setas das ferramentas -->
    <span class="bloco__numero" aria-hidden="true">
      <span class="bloco__digito">{{ numero }}</span>
      <span class="bloco__alca" title="Arraste para mudar a ordem"><GripVertical :size="16" /></span>
    </span>

    <div class="bloco__corpo">
      <p v-if="regra" class="bloco__regra">
        <CornerDownRight :size="14" aria-hidden="true" />
        só aparece se {{ regra }}
      </p>

      <div class="bloco__enunciado">
        <TextoLivre
          ref="enunciado"
          v-model="pergunta.titulo"
          uma-linha
          class="bloco__titulo"
          placeholder="Escreva sua pergunta"
          maxlength="500"
          :aria-label="`Enunciado da pergunta ${numero}`"
        />
        <span v-if="pergunta.obrigatoria" class="bloco__obrigatoria" title="Obrigatória">*</span>
      </div>

      <TextoLivre
        v-if="selecionada || pergunta.descricao"
        v-model="pergunta.descricao"
        class="bloco__descricao"
        placeholder="Descrição (opcional)"
        maxlength="1000"
        :aria-label="`Descrição da pergunta ${numero}`"
      />

      <OpcoesPergunta v-if="temOpcoesEditaveis(pergunta.tipo)" :pergunta="pergunta" />
      <AmostraResposta v-else :tipo="pergunta.tipo" />

      <template v-if="selecionada">
        <RegrasPergunta :pergunta="pergunta" :anteriores="anteriores" />
        <FerramentasPergunta
          :pergunta="pergunta"
          :primeira="numero === 1"
          :ultima="numero === total"
          @trocar-tipo="emit('trocar-tipo', $event)"
          @mover="emit('mover', $event)"
          @duplicar="emit('duplicar')"
          @excluir="emit('excluir')"
        />
      </template>
    </div>

    <!-- O .stop impede que o clique no menu selecione esta pergunta depois de a nova ser criada -->
    <div v-if="numero < total" class="bloco__inserir" @click.stop @focusin.stop>
      <MenuAdicionar compacto @escolher="emit('inserir', $event)" />
    </div>
  </li>
</template>

<style scoped>
.bloco {
  position: relative;
  display: grid;
  grid-template-columns: 28px 1fr;
  gap: var(--espaco-2);
  padding: var(--espaco-4);
  border: 1px solid transparent;
  border-radius: var(--canto-grande);
  transition: border-color 0.15s, background 0.15s;
}
.bloco:hover { border-color: var(--cor-borda); }
.bloco--selecionado,
.bloco--selecionado:hover { border-color: var(--cor-borda); background: var(--cor-fundo); box-shadow: 0 2px 10px rgb(31 27 22 / 0.05); }

.bloco__numero { padding-top: 3px; color: var(--cor-texto-suave); font-size: 0.85rem; font-weight: 600; }
.bloco__alca { display: none; cursor: grab; touch-action: none; }
.bloco__alca:hover { color: var(--cor-texto); }
.bloco:hover .bloco__alca,
.bloco--selecionado .bloco__alca { display: inline-flex; }
.bloco:hover .bloco__digito,
.bloco--selecionado .bloco__digito { display: none; }

/* Lugar onde a pergunta vai cair enquanto é arrastada */
.bloco--fantasma { border: 1.5px dashed var(--cor-caneta); background: var(--cor-fundo-suave); opacity: 0.6; }

.bloco__corpo { display: flex; flex-direction: column; gap: var(--espaco-3); min-width: 0; }

.bloco__regra {
  display: inline-flex;
  align-items: center;
  gap: var(--espaco-1);
  margin: 0;
  color: var(--cor-texto-suave);
  font-size: 0.82rem;
}

.bloco__enunciado { display: flex; gap: var(--espaco-1); }
.bloco__titulo { font-size: 1.1rem; font-weight: 600; line-height: 1.4; }
.bloco__obrigatoria { color: var(--cor-caneta); font-weight: 700; }
.bloco__descricao { margin-top: calc(var(--espaco-2) * -1); color: var(--cor-texto-suave); font-size: 0.92rem; line-height: 1.5; }

/* O "+" fica na divisa com a próxima pergunta, alinhado ao número.
   Aparece no hover, na pergunta selecionada (único jeito no celular) e enquanto o menu está aberto. */
.bloco__inserir {
  position: absolute;
  z-index: 2;
  bottom: -16px;
  left: calc(var(--espaco-4) + 2px);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s;
}
.bloco:hover .bloco__inserir,
.bloco--selecionado .bloco__inserir,
.bloco__inserir:focus-within { opacity: 1; pointer-events: auto; }

@media (max-width: 600px) {
  .bloco { grid-template-columns: 1fr; padding: var(--espaco-3); }
  .bloco__inserir { left: var(--espaco-3); }
}
</style>
