<script setup>
// Seção "Seu nome": o nome que aparece no topo do sistema
import Botao from '@/comum/components/Botao.vue';
import { useNome } from '../useConta';

const { nome, mudou, salvando, erro, salvar } = useNome();
</script>

<template>
  <section class="folha-conta" aria-labelledby="titulo-nome">
    <h2 id="titulo-nome" class="folha-conta__titulo titulo-formulado">Seu nome</h2>
    <p class="folha-conta__texto">É assim que você aparece no topo do Formulado.</p>

    <form class="nome" @submit.prevent="salvar">
      <label class="campo-conta">
        <span class="campo-conta__rotulo">Nome</span>
        <input v-model="nome" class="campo-conta__entrada" required maxlength="100" autocomplete="name" />
      </label>
      <p v-if="erro" class="erro-conta" role="alert">{{ erro }}</p>
      <div class="folha-conta__rodape">
        <Botao type="submit" variante="principal" :disabled="!mudou || salvando">
          {{ salvando ? 'Salvando…' : 'Salvar nome' }}
        </Botao>
      </div>
    </form>
  </section>
</template>

<style scoped>
.nome { display: flex; flex-direction: column; gap: var(--espaco-3); }
</style>
