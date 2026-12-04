<script setup>
// Uma linha da lista "Meus formulários". Clicar na linha abre o editor.
import { plural, tempoRelativo } from '@/services/formato';
import MenuAcoes from './MenuAcoes.vue';

defineProps({ formulario: { type: Object, required: true } });
defineEmits(['acao']);
</script>

<template>
  <li class="item">
    <RouterLink :to="`/formularios/${formulario.id}/editar`" class="item__link">
      <span class="item__titulo">{{ formulario.titulo }}</span>
      <span class="item__detalhe">editado {{ tempoRelativo(formulario.atualizadoEm) }}</span>
    </RouterLink>

    <span class="item__status" :class="{ 'item__status--aberto': formulario.ativo }">
      {{ formulario.ativo ? 'Aberto' : 'Encerrado' }}
    </span>
    <span class="item__respostas">{{ plural(formulario.totalRespostas, 'resposta', 'respostas') }}</span>

    <MenuAcoes class="item__menu" :titulo="formulario.titulo" @escolher="$emit('acao', $event)" />
  </li>
</template>

<style scoped>
.item {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 110px 120px 32px;
  align-items: center;
  gap: var(--espaco-4);
  padding: var(--espaco-3) var(--espaco-3);
  border-radius: var(--canto);
  transition: background 0.15s;
}
.item:hover { background: var(--cor-fundo-suave); }

.item__link {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  color: inherit;
  text-decoration: none;
}
/* A área clicável do link cobre a linha inteira */
.item__link::after { content: ''; position: absolute; inset: 0; border-radius: inherit; }
.item__link:focus-visible { outline: none; }
.item__link:focus-visible::after { outline: 2px solid var(--cor-destaque); }

.item__titulo { font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.item__detalhe,
.item__respostas { font-size: 0.85rem; color: var(--cor-texto-suave); }

.item__status { display: inline-flex; align-items: center; gap: 6px; font-size: 0.85rem; color: var(--cor-texto-suave); }
.item__status::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: var(--cor-borda); }
.item__status--aberto { color: var(--cor-texto); }
.item__status--aberto::before { background: var(--cor-aberto); }

/* O menu fica por cima da área clicável do link */
.item__menu { z-index: 1; }

/* Celular: status e respostas descem para baixo do título */
@media (max-width: 600px) {
  .item {
    grid-template-columns: 1fr auto;
    grid-template-areas: 'link menu' 'info info';
    row-gap: var(--espaco-1);
  }
  .item__link { grid-area: link; }
  .item__menu { grid-area: menu; }
  .item__status { grid-area: info; }
  .item__respostas { grid-area: info; justify-self: end; }
}
</style>
