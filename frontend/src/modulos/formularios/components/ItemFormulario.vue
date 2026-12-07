<script setup>
// Uma linha da lista "Seus formulários". Clicar na linha abre o editor.
// A plaquinha à esquerda usa a cor da marca do próprio formulário (tema.corPrimaria).
import { computed } from 'vue';
import { plural, tempoRelativo } from '@/services/formato';
import { corEscura } from '@/services/tema';
import MenuAcoes from './MenuAcoes.vue';

const props = defineProps({ formulario: { type: Object, required: true } });
defineEmits(['acao']);

const cor = computed(() => props.formulario.tema?.corPrimaria || '#1f1b16');
const estiloPlaca = computed(() => ({
  background: cor.value,
  color: corEscura(cor.value) ? '#ffffff' : '#1f1b16',
}));
const nome = computed(() => props.formulario.titulo.trim() || 'Formulário sem título'); // rascunho pode não ter título
const inicial = computed(() => nome.value.charAt(0).toUpperCase());

// Fechado e sem nenhuma resposta = ainda não foi publicado (até o banco ter o estado "rascunho")
const situacao = computed(() => {
  if (props.formulario.ativo) return 'Aberto';
  return props.formulario.totalRespostas ? 'Encerrado' : 'Não publicado';
});
</script>

<template>
  <li class="item">
    <span class="item__placa titulo-formulado" :style="estiloPlaca" aria-hidden="true">{{ inicial }}</span>

    <RouterLink :to="`/formularios/${formulario.id}/editar`" class="item__link">
      <span class="item__titulo">{{ nome }}</span>
      <span class="item__detalhe">editado {{ tempoRelativo(formulario.atualizadoEm) }}</span>
    </RouterLink>

    <span class="item__status" :class="{ 'item__status--aberto': formulario.ativo }">
      {{ situacao }}
    </span>
    <span class="item__respostas">{{ plural(formulario.totalRespostas, 'resposta', 'respostas') }}</span>

    <MenuAcoes class="item__menu" :titulo="nome" @escolher="$emit('acao', $event)" />
  </li>
</template>

<style scoped>
.item {
  position: relative;
  display: grid;
  grid-template-columns: 40px 1fr 100px 110px 32px;
  align-items: center;
  gap: var(--espaco-4);
  padding: var(--espaco-3) var(--espaco-2);
  border-bottom: 1px solid var(--cor-borda);
  transition: background 0.15s;
}
.item:hover { background: var(--cor-fundo-suave); }

.item__placa {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: var(--canto);
  font-size: 1.2rem;
  transition: transform 0.2s;
}
.item:hover .item__placa { transform: rotate(-4deg); }

.item__link { display: flex; flex-direction: column; gap: 2px; min-width: 0; color: inherit; text-decoration: none; }
/* A área clicável do link cobre a linha inteira */
.item__link::after { content: ''; position: absolute; inset: 0; }
.item__link:focus-visible { outline: none; }
.item__link:focus-visible::after { outline: 2px solid var(--cor-texto); outline-offset: -2px; }

.item__titulo { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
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
    grid-template-columns: 40px 1fr 32px;
    grid-template-areas: 'placa link menu' 'placa info info';
    row-gap: 2px;
  }
  .item__placa { grid-area: placa; }
  .item__link { grid-area: link; }
  .item__menu { grid-area: menu; }
  .item__status { grid-area: info; }
  .item__respostas { grid-area: info; justify-self: end; }
}
</style>
