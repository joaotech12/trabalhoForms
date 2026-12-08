<script setup>
// Fundo da página (cor lisa, degradê ou imagem) e imagem de capa no topo
import SeletorImagem from '@/components/SeletorImagem.vue';
import CampoCor from './CampoCor.vue';
import GrupoOpcoes from './GrupoOpcoes.vue';

defineProps({ tema: { type: Object, required: true } });

const TIPOS_FUNDO = [
  { valor: 'cor', rotulo: 'Cor lisa' },
  { valor: 'gradiente', rotulo: 'Degradê' },
  { valor: 'imagem', rotulo: 'Imagem' },
];
const ALTURAS_CAPA = [
  { valor: 'baixa', rotulo: 'Baixa' },
  { valor: 'media', rotulo: 'Média' },
  { valor: 'alta', rotulo: 'Alta' },
];
</script>

<template>
  <GrupoOpcoes v-model="tema.fundoTipo" rotulo="Fundo da página" :opcoes="TIPOS_FUNDO" />

  <div v-if="tema.fundoTipo === 'gradiente'" class="ajuste__duas">
    <CampoCor v-model="tema.corFundo" rotulo="De" />
    <CampoCor v-model="tema.corFundo2" rotulo="Até" />
  </div>

  <template v-if="tema.fundoTipo === 'imagem'">
    <SeletorImagem v-model="tema.fundoImagem" prontas altura="110px" />
    <label class="ajuste">
      <span class="ajuste__rotulo">Escurecer a imagem: {{ tema.fundoEscurecer }}%</span>
      <input v-model.number="tema.fundoEscurecer" type="range" min="0" max="80" step="5" />
      <span class="ajuste__dica">Ajuda a ler o texto. Com imagem escura, deixe o texto claro em "Avançado".</span>
    </label>
  </template>

  <div class="ajuste">
    <span class="ajuste__rotulo">Capa (imagem no topo)</span>
    <SeletorImagem v-model="tema.capa" prontas altura="90px" />
  </div>
  <GrupoOpcoes v-if="tema.capa" v-model="tema.capaAltura" rotulo="Altura da capa" :opcoes="ALTURAS_CAPA" />
</template>
