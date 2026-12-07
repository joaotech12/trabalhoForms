<script setup>
// Jeito dos campos de resposta e dos botões, cantos e textos dos botões
import GrupoOpcoes from './GrupoOpcoes.vue';

defineProps({ tema: { type: Object, required: true } });

const ESTILOS_CAMPO = [
  { valor: 'caixa', rotulo: 'Caixa' },
  { valor: 'linha', rotulo: 'Só a linha' },
];
const ESTILOS_BOTAO = [
  { valor: 'cheio', rotulo: 'Preenchido' },
  { valor: 'contorno', rotulo: 'Contorno' },
];
</script>

<template>
  <div class="ajuste__duas">
    <GrupoOpcoes v-model="tema.estiloCampo" rotulo="Campos" :opcoes="ESTILOS_CAMPO" />
    <GrupoOpcoes v-model="tema.estiloBotao" rotulo="Botões" :opcoes="ESTILOS_BOTAO" />
  </div>

  <label class="ajuste">
    <span class="ajuste__rotulo">Cantos arredondados: {{ tema.cantos }}px</span>
    <input v-model.number="tema.cantos" type="range" min="0" max="28" />
  </label>

  <div class="ajuste__duas">
    <label class="ajuste">
      <span class="ajuste__rotulo">Botão de começar</span>
      <input v-model="tema.textoComecar" class="ajuste__entrada" maxlength="40" placeholder="Começar" />
    </label>
    <label class="ajuste">
      <span class="ajuste__rotulo">Botão de enviar</span>
      <input v-model="tema.textoBotao" class="ajuste__entrada" maxlength="40" placeholder="Enviar respostas" />
    </label>
  </div>
</template>
