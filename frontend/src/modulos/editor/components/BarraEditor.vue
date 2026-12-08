<script setup>
// Barra do topo do editor: voltar, título, situação do salvamento e as ações principais.
// Rascunho salva sozinho; formulário publicado ganha o botão "Publicar alterações" quando algo muda.
import { ArrowLeft, Eye, Send, Share2 } from 'lucide-vue-next';
import Botao from '@/comum/components/Botao.vue';

defineProps({
  titulo: { type: String, required: true },
  publicado: { type: Boolean, default: false },
  alterado: { type: Boolean, default: false },
  situacao: { type: String, default: '' },
});
const emit = defineEmits(['publicar', 'publicar-alteracoes', 'compartilhar', 'previa']);
</script>

<template>
  <header class="barra">
    <RouterLink to="/" class="barra__voltar" aria-label="Voltar para seus formulários">
      <ArrowLeft :size="18" aria-hidden="true" />
    </RouterLink>

    <p class="barra__titulo titulo-formulado">{{ titulo || 'Formulário sem título' }}</p>

    <span class="barra__situacao" :class="{ 'barra__situacao--pendente': publicado && alterado }" role="status">{{ situacao }}</span>

    <div class="barra__acoes">
      <Botao variante="fantasma" @click="emit('previa')">
        <Eye :size="16" aria-hidden="true" />
        <span class="barra__texto">Pré-visualizar</span>
      </Botao>
      <template v-if="publicado">
        <Botao v-if="alterado" title="Ctrl + S" @click="emit('publicar-alteracoes')">Publicar alterações</Botao>
        <Botao variante="principal" @click="emit('compartilhar')">
          <Share2 :size="16" aria-hidden="true" />
          Compartilhar
        </Botao>
      </template>
      <Botao v-else variante="principal" @click="emit('publicar')">
        <Send :size="16" aria-hidden="true" />
        Publicar
      </Botao>
    </div>
  </header>
</template>

<style scoped>
.barra {
  display: flex;
  align-items: center;
  gap: var(--espaco-3);
  flex-wrap: wrap;
  padding: var(--espaco-3) var(--espaco-6);
}

.barra__voltar {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: var(--canto);
  color: var(--cor-texto-suave);
}
.barra__voltar:hover { background: var(--cor-fundo-suave); color: var(--cor-texto); }

.barra__titulo {
  flex: 1;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  color: var(--cor-texto);
  font-size: 1.1rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.barra__situacao { font-size: 0.85rem; color: var(--cor-texto-suave); }
.barra__situacao--pendente { color: var(--cor-caneta); }

.barra__acoes { display: flex; gap: var(--espaco-2); }

@media (max-width: 700px) {
  .barra { padding: var(--espaco-3) var(--espaco-4); }
  .barra__texto { display: none; } /* no celular, o botão fica só com o ícone do olho */
  .barra__situacao { order: 3; }
}
</style>
