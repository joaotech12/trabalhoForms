<script setup lang="ts">

import Default from '../layout/Default.vue';




import { ref } from 'vue'

import { useRoute, useRouter } from 'vue-router'

import { entrar } from '@/services/api'

import { guardarSessao } from '@/services/sessao'

const rota = useRoute()

const router = useRouter()

const email = ref('')
const senha = ref('')
const mensagem = ref('')

async function login() {
  mensagem.value = ''

  try {
    guardarSessao(await entrar(email.value,senha.value))
    router.push('/')
  } catch (e) {
     mensagem.value = (e as Error).message
  }
//chamar api

  
}
</script>



<template>
  <div class="container">
    <h1>Acessar a Conta </h1>

    
    <form @submit.prevent="login">
      <input
        v-model="email"
        type="email"
        placeholder="Seu e-mail"
        required
      />

      <input
        v-model="senha"
        type="password"
        placeholder="Sua senha"
        required
      />

      <button>Entrar</button>
    </form>

    <p>{{ mensagem }}</p>


    
      <router-link to="/cadastro">
      Criar conta

    </router-link>
  </div>



    
</template>
<style scoped>
.container {
  max-width: 400px;
  margin: 70px auto;
  padding: 25px;
}

input {
  display: block;
  width: 100%;
  padding: 12px;
  margin: 12px 0;
  box-sizing: border-box;
}

button {
  width: 100%;
  padding: 12px;
  background: hsl(0, 0%, 0%);
  color: white;
  border: none;
}
</style>
>>>>>>> stage:frontend/src/views/Login.vue
