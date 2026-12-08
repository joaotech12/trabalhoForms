<script setup>
// Logotipo no topo do formulário. Posição e tamanho só aparecem depois de escolher um.
import SeletorImagem from '@/components/SeletorImagem.vue';
import GrupoOpcoes from './GrupoOpcoes.vue';

defineProps({ tema: { type: Object, required: true } });
</script>

<template>
  <div class="ajuste">
    <span class="ajuste__rotulo">Logo</span>
    <!-- PNG para manter o fundo transparente -->
    <SeletorImagem v-model="tema.logo" formato="image/png" :tamanho-maximo="400" altura="64px" />
    <div v-if="tema.logo" class="ajuste__duas">
      <GrupoOpcoes v-model="tema.logoPosicao" rotulo="Posição" :opcoes="[{ valor: 'esquerda', rotulo: 'Esquerda' }, { valor: 'centro', rotulo: 'Centro' }]" />
      <GrupoOpcoes v-model="tema.logoTamanho" rotulo="Tamanho" :opcoes="[{ valor: 'p', rotulo: 'P' }, { valor: 'm', rotulo: 'M' }, { valor: 'g', rotulo: 'G' }]" />
    </div>
  </div>
</template>
