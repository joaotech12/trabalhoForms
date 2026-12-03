<script setup>
// Barra do topo do editor: voltar, título, situação do salvamento e as ações principais.
import { computed } from 'vue';
import { ArrowLeft, Eye, Send, Share2 } from 'lucide-vue-next';
import Botao from '@/comum/components/Botao.vue';

const props = defineProps({
  titulo: { type: String, required: true },
  publicado: { type: Boolean, default: false },
  alterado: { type: Boolean, default: false },
  salvando: { type: Boolean, default: false },
});
const emit = defineEmits(['update:titulo', 'salvar', 'publicar', 'compartilhar', 'previa']);

const situacao = computed(() => {
  if (props.salvando) return 'Salvando…';
  return props.alterado ? 'Alterações não salvas' : 'Tudo salvo';
});
</script>

<template>
  <header class="barra">
    <RouterLink to="/" class="barra__voltar" aria-label="Voltar para seus formulários">
      <ArrowLeft :size="18" aria-hidden="true" />
    </RouterLink>

    <input
      class="barra__titulo titulo-formulado"
      :value="titulo"
      maxlength="200"
      placeholder="Formulário sem título"
      aria-label="Título do formulário"
      @input="emit('update:titulo', $event.target.value)"
    />

    <span class="barra__situacao" :class="{ 'barra__situacao--pendente': alterado }" role="status">{{ situacao }}</span>

    <div class="barra__acoes">
      <Botao variante="fantasma" @click="emit('previa')">
        <Eye :size="16" aria-hidden="true" />
        <span class="barra__texto">Pré-visualizar</span>
      </Botao>
      <Botao :disabled="salvando || !alterado" title="Ctrl + S" @click="emit('salvar')">Salvar</Botao>
      <Botao v-if="publicado" variante="principal" @click="emit('compartilhar')">
        <Share2 :size="16" aria-hidden="true" />
        Compartilhar
      </Botao>
      <Botao v-else variante="principal" :disabled="salvando" @click="emit('publicar')">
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
  min-width: 160px;
  padding: var(--espaco-1) var(--espaco-2);
  border: 1px solid transparent;
  border-radius: var(--canto);
  background: transparent;
  color: var(--cor-texto);
  font-size: 1.25rem;
}
.barra__titulo:hover { border-color: var(--cor-borda); }
.barra__titulo:focus { border-color: var(--cor-texto); box-shadow: none; background: var(--cor-fundo); }

.barra__situacao { font-size: 0.85rem; color: var(--cor-texto-suave); }
.barra__situacao--pendente { color: var(--cor-caneta); }

.barra__acoes { display: flex; gap: var(--espaco-2); }

@media (max-width: 700px) {
  .barra { padding: var(--espaco-3) var(--espaco-4); }
  .barra__texto { display: none; } /* no celular, o botão fica só com o ícone do olho */
  .barra__situacao { order: 3; }
}
</style>
