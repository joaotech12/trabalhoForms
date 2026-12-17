<script setup>
// Avançado: cada cor separada, fonte dos títulos, tamanho, largura, alinhamento e extras
import { FONTES } from '../catalogo';
import CampoCor from './CampoCor.vue';
import GrupoOpcoes from './GrupoOpcoes.vue';

defineProps({ tema: { type: Object, required: true } });

const TAMANHOS = [
  { valor: 'p', rotulo: 'Pequeno' },
  { valor: 'm', rotulo: 'Normal' },
  { valor: 'g', rotulo: 'Grande' },
];
const LARGURAS = [
  { valor: 'estreita', rotulo: 'Estreita' },
  { valor: 'normal', rotulo: 'Normal' },
  { valor: 'larga', rotulo: 'Larga' },
];
const ALINHAMENTOS = [
  { valor: 'esquerda', rotulo: 'Esquerda' },
  { valor: 'centro', rotulo: 'Centro' },
];
const EXTRAS = [
  { campo: 'mostrarProgresso', rotulo: 'Barra de progresso no topo' },
  { campo: 'mostrarNumeros', rotulo: 'Numerar as perguntas' },
  { campo: 'mostrarMarca', rotulo: 'Rodapé "Feito com Formulado"' },
];
</script>

<template>
  <div class="ajuste__duas">
    <CampoCor v-model="tema.corFundo" rotulo="Fundo" />
    <CampoCor v-model="tema.corTexto" rotulo="Texto" />
    <CampoCor v-model="tema.corCampo" rotulo="Fundo dos campos" />
  </div>

  <label class="ajuste">
    <span class="ajuste__rotulo">Fonte dos títulos</span>
    <select v-model="tema.fonteTitulo" class="ajuste__entrada">
      <option value="">A mesma do texto</option>
      <option v-for="f in FONTES" :key="f.nome" :value="f.nome">{{ f.nome }} ({{ f.jeito.toLowerCase() }})</option>
    </select>
  </label>

  <GrupoOpcoes v-model="tema.tamanhoFonte" rotulo="Tamanho do texto" :opcoes="TAMANHOS" />
  <div class="ajuste__duas">
    <GrupoOpcoes v-model="tema.largura" rotulo="Largura" :opcoes="LARGURAS" />
    <GrupoOpcoes v-model="tema.alinhamento" rotulo="Alinhamento" :opcoes="ALINHAMENTOS" />
  </div>

  <fieldset class="ajuste">
    <legend class="ajuste__rotulo">Extras</legend>
    <label v-for="e in EXTRAS" :key="e.campo" class="extra">
      <input v-model="tema[e.campo]" type="checkbox" />
      {{ e.rotulo }}
    </label>
  </fieldset>
</template>

<style scoped>
.extra { display: flex; align-items: center; gap: var(--espaco-2); font-size: 0.9rem; cursor: pointer; }
</style>
