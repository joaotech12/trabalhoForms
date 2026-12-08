<script setup>
// Aba "Editar": o formulário como uma página, no estilo do Tally.
// Título, descrição e perguntas são escritos direto onde aparecem.
import { computed } from 'vue';
import { VueDraggable } from 'vue-draggable-plus';
import TextoLivre from '@/comum/components/TextoLivre.vue';
import { usePerguntas } from '../usePerguntas';
import BlocoPergunta from './BlocoPergunta.vue';
import MenuAdicionar from './MenuAdicionar.vue';

const props = defineProps({ formulario: { type: Object, required: true } });
const selecionada = defineModel('selecionada', { type: String, default: null });

const perguntas = computed(() => props.formulario.perguntas);
const { adicionar, duplicar, excluir, mover, trocarTipo, limparCondicoes } = usePerguntas(() => props.formulario, selecionada);
</script>

<template>
  <article class="folha">
    <header class="folha__cabecalho">
      <!-- O campo herda a fonte do <h1> (Fraunces) -->
      <h1 class="folha__titulo titulo-formulado">
        <TextoLivre v-model="formulario.titulo" uma-linha placeholder="Formulário sem título" maxlength="200" aria-label="Título do formulário" />
      </h1>
      <TextoLivre
        v-model="formulario.descricao"
        class="folha__descricao"
        placeholder="Escreva uma descrição (opcional)"
        maxlength="1000"
        aria-label="Descrição do formulário"
      />
    </header>

    <!-- Arrastar pela alça (⋮⋮) reordena a lista; ao soltar, as condições inválidas são removidas como nas setas -->
    <VueDraggable
      v-model="formulario.perguntas"
      target=".folha__perguntas"
      handle=".bloco__alca"
      ghost-class="bloco--fantasma"
      :animation="150"
      @end="limparCondicoes"
    >
      <TransitionGroup name="bloco" tag="ol" class="folha__perguntas" aria-label="Perguntas">
        <BlocoPergunta
          v-for="(p, i) in perguntas"
          :key="p.id"
          :pergunta="p"
          :numero="i + 1"
          :total="perguntas.length"
          :anteriores="perguntas.slice(0, i)"
          :selecionada="selecionada === p.id"
          @selecionar="selecionada = p.id"
          @trocar-tipo="trocarTipo(p, $event)"
          @mover="mover(p.id, $event)"
          @duplicar="duplicar(p.id)"
          @excluir="excluir(p.id)"
          @inserir="adicionar($event, i + 1)"
        />
      </TransitionGroup>
    </VueDraggable>

    <p v-if="!perguntas.length" class="folha__vazia">Nenhuma pergunta ainda. Que tal começar pela primeira?</p>

    <MenuAdicionar @escolher="adicionar" />
  </article>
</template>

<style scoped>
.folha { display: flex; flex-direction: column; gap: var(--espaco-4); }

/* O cabeçalho se alinha com o enunciado das perguntas (depois da coluna do número) */
.folha__cabecalho {
  display: flex;
  flex-direction: column;
  gap: var(--espaco-2);
  padding: 0 var(--espaco-4) var(--espaco-6) calc(var(--espaco-4) + 28px + var(--espaco-2));
}
.folha__titulo { margin: 0; font-size: 2.2rem; line-height: 1.2; }
.folha__descricao { color: var(--cor-texto-suave); font-size: 1.02rem; line-height: 1.5; }

.folha__perguntas { display: flex; flex-direction: column; gap: var(--espaco-2); margin: 0; padding: 0; list-style: none; }
.folha__vazia { margin: 0; padding-left: calc(var(--espaco-4) + 28px + var(--espaco-2)); color: var(--cor-texto-suave); }

/* Animação ao adicionar, excluir e mover */
.bloco-move { transition: transform 0.25s ease; }
.bloco-enter-active,
.bloco-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.bloco-enter-from,
.bloco-leave-to { opacity: 0; transform: translateY(-6px); }

@media (max-width: 600px) {
  .folha__cabecalho,
  .folha__vazia { padding-left: var(--espaco-3); padding-right: var(--espaco-3); }
  .folha__titulo { font-size: 1.7rem; }
}
</style>
