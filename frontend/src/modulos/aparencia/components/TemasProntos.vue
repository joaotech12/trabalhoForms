<script setup>
// Temas prontos: cada cartão é uma miniatura com o fundo, a fonte, um campo e o botão do tema
import { onMounted } from 'vue';
import { carregarFonte, fundoDoTema } from '@/services/tema';
import { TEMAS_PRONTOS } from '../catalogo';

defineProps({ emUso: { type: Function, required: true } });
const emit = defineEmits(['aplicar']);

onMounted(() => {
  for (const { tema } of TEMAS_PRONTOS) {
    carregarFonte(tema.fonte);
    carregarFonte(tema.fonteTitulo);
  }
});

function estiloMiniatura(t) {
  return {
    background: fundoDoTema(t),
    color: t.corTexto,
    fontFamily: `'${t.fonteTitulo || t.fonte}', serif`,
    '--mini-primaria': t.corPrimaria,
    '--mini-campo': t.estiloCampo === 'linha' ? 'transparent' : t.corCampo,
    '--mini-cantos': `${Math.min(t.cantos, 10)}px`,
  };
}
</script>

<template>
  <ul class="temas" aria-label="Temas prontos">
    <li v-for="m in TEMAS_PRONTOS" :key="m.nome">
      <button type="button" class="tema" :aria-pressed="emUso(m.tema)" @click="emit('aplicar', m.tema)">
        <span class="tema__mini" :style="estiloMiniatura(m.tema)" aria-hidden="true">
          <b class="tema__letras">Aa</b>
          <i class="tema__campo"></i>
          <i class="tema__botao" :class="{ 'tema__botao--contorno': m.tema.estiloBotao === 'contorno' }"></i>
        </span>
        <span class="tema__nome">{{ m.nome }}</span>
      </button>
    </li>
  </ul>
</template>

<style scoped>
.temas { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--espaco-3); margin: 0; padding: 0; list-style: none; }

.tema { display: flex; flex-direction: column; gap: var(--espaco-1); width: 100%; padding: 0; border: 0; background: none; font: inherit; cursor: pointer; }
.tema__mini {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 76px;
  padding: var(--espaco-2);
  border: 1px solid var(--cor-borda);
  border-radius: var(--canto);
  transition: transform 0.15s, box-shadow 0.15s;
}
.tema:hover .tema__mini { transform: translateY(-2px); box-shadow: 0 6px 16px rgb(31 27 22 / 0.1); }
.tema[aria-pressed='true'] .tema__mini { outline: 2px solid var(--cor-texto); outline-offset: 2px; }
.tema:focus-visible { outline: none; }
.tema:focus-visible .tema__mini { outline: 2px solid var(--cor-caneta); outline-offset: 2px; }

.tema__letras { font-size: 1.15rem; font-weight: 600; line-height: 1; }
.tema__campo { display: block; height: 10px; border-bottom: 2px solid color-mix(in srgb, currentColor 25%, transparent); border-radius: 3px; background: var(--mini-campo); }
.tema__botao { display: block; width: 55%; height: 12px; border: 2px solid var(--mini-primaria); border-radius: var(--mini-cantos); background: var(--mini-primaria); }
.tema__botao--contorno { background: transparent; }
.tema__nome { font-size: 0.8rem; color: var(--cor-texto-suave); text-align: center; }
.tema[aria-pressed='true'] .tema__nome { color: var(--cor-texto); font-weight: 500; }

@media (max-width: 520px) {
  .temas { grid-template-columns: repeat(2, 1fr); }
}
</style>
