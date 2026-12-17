<script setup>
// Seção "Senha": pede a atual (só quem sabe a senha muda a senha) e a nova duas vezes
import Botao from '@/comum/components/Botao.vue';
import { useSenha } from '../useConta';

const { senha, preenchida, salvando, erro, trocar } = useSenha();
</script>

<template>
  <section class="folha-conta" aria-labelledby="titulo-senha">
    <h2 id="titulo-senha" class="folha-conta__titulo titulo-formulado">Senha</h2>
    <p class="folha-conta__texto">Escolha uma senha com pelo menos 6 caracteres.</p>

    <form class="senha" @submit.prevent="trocar">
      <label class="campo-conta">
        <span class="campo-conta__rotulo">Senha atual</span>
        <input v-model="senha.atual" type="password" class="campo-conta__entrada" required autocomplete="current-password" />
      </label>
      <div class="senha__duas">
        <label class="campo-conta">
          <span class="campo-conta__rotulo">Nova senha</span>
          <input v-model="senha.nova" type="password" class="campo-conta__entrada" required minlength="6" maxlength="72" autocomplete="new-password" />
        </label>
        <label class="campo-conta">
          <span class="campo-conta__rotulo">Repita a nova senha</span>
          <input v-model="senha.confirmacao" type="password" class="campo-conta__entrada" required maxlength="72" autocomplete="new-password" />
        </label>
      </div>
      <p v-if="erro" class="erro-conta" role="alert">{{ erro }}</p>
      <div class="folha-conta__rodape">
        <Botao type="submit" variante="principal" :disabled="!preenchida || salvando">
          {{ salvando ? 'Trocando…' : 'Trocar senha' }}
        </Botao>
      </div>
    </form>
  </section>
</template>

<style scoped>
.senha { display: flex; flex-direction: column; gap: var(--espaco-3); }
.senha__duas { display: grid; grid-template-columns: 1fr 1fr; gap: var(--espaco-3); }

@media (max-width: 520px) {
  .senha__duas { grid-template-columns: 1fr; }
}
</style>
