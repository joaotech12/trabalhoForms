<script setup>
import { ref } from 'vue'
import { fazerLogin } from '../services/api'

const isLogin = ref(true)
const showPassword = ref(false)

const email = ref('')
const password = ref('')
const name = ref('')
const perfil = 'usuario'
function toggleMode() {
  isLogin.value = !isLogin.value
  email.value = ''
  password.value = ''
  name.value = ''
}

async function submitForm() {
  if (!email.value || !password.value) {
    alert('Preencha seu e-mail e senha.')
    return
  }

  try {
    const token = localStorage.getItem('token')

    const resposta = await fazerLogin( 
     
      {
        nome: name.value,
        email: email.value,
        senha: password.value,
        perfil: perfil
      }
    )

    const dados = await resposta.json()

    if (!resposta.ok) {
      throw new Error(dados.message || 'Erro ao cadastrar usuário')
    }

    alert('Usuário cadastrado com sucesso!')

    // Limpar formulário
    nome.value = ''
    email.value = ''
    senha.value = ''
    perfil.value = 'usuario'

  } catch (erro) {
    alert(erro.message)
    console.error(erro)
  }
  
}

function socialLogin(provider) {
  alert(`Configure a autenticação com ${provider}.`)
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-container">

      <div class="logo">
        
        
      </div>

      <div class="auth-content">

        <h1>
          {{ isLogin ? 'Bem Vindo ' : 'Crie sua conta' }}
        </h1>

        <p class="subtitle">
          {{
            isLogin
              ? 'Acesse Sua Conta'
              : ''
          }}
        </p>

      

        <div class="separator">
          
        </div>

        <form @submit.prevent="submitForm">

          <div v-if="!isLogin" class="form-group">
            <label>Nome Completo</label>
            <input
              v-model="name"
              type="text"
              placeholder="Your name"
              required
            />
          </div>

          <div class="form-group">
            <label>Email</label>
            <input
              v-model="email"
              type="email"
              placeholder="name@example.com"
              required
            />
          </div>

          <div class="form-group">
            <label>Senha</label>

            <div class="password-wrapper">
              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Enter your password"
                required
              />

              <button
                type="button"
                class="show-password"
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? 'Hide' : 'Show' }}
              </button>
            </div>
          </div>

          <div v-if="isLogin" class="forgot-password">
          
          </div>

          <button type="submit" class="continue-button">
            {{ isLogin ? 'Continue' : 'Criar uma conta' }}
          </button>

          <!--  -->
        </form>

        <div class="signup-text">
          <template v-if="isLogin">
            Ainda não tem uma conta?
          </template>
          <template v-else>
            Já tem uma conta?
          </template>

          <a href="#" @click.prevent="toggleMode">
            {{ isLogin ? 'Inscrever-se' : 'Conecte-se' }}
          </a>
        </div>

      </div>

    

    </section>
  </main>
</template>
<style scoped>
* {
  box-sizing: border-box;
}

.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  padding: 40px 20px;
  font-family: Inter, -apple-system, BlinkMacSystemFont,
    "Segoe UI", sans-serif;
  color: #171717;
}

.auth-container {
  width: 100%;
  max-width: 390px;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  font-size: 23px;
  font-weight: 750;
  letter-spacing: -1px;
  margin-bottom: 45px;
}

.logo-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #171717;
  color: white;
  border-radius: 8px;
  font-size: 19px;
}

.auth-content h1 {
  font-size: 27px;
  font-weight: 650;
  letter-spacing: -1px;
  text-align: center;
  margin: 0 0 9px;
}

.subtitle {
  color: #858585;
  text-align: center;
  font-size: 14px;
  margin-bottom: 29px;
}

.social-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.social-buttons button {
  height: 46px;
  background: white;
  border: 1px solid #e5e5e5;
  border-radius: 7px;
  font-size: 14px;
  font-weight: 550;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: background .2s, border .2s;
}

.social-buttons button:hover {
  background: #f8f8f8;
  border-color: #cfcfcf;
}

.google-icon {
  font-size: 18px;
  font-weight: bold;
  color: #4285f4;
}

.apple-icon {
  font-size: 17px;
  color: #000;
}

.chatgpt-icon {
  font-size: 20px;
  color: #10a37f;
}

.separator {
  display: flex;
  align-items: center;
  gap: 13px;
  margin: 25px 0;
  color: #a0a0a0;
  font-size: 11px;
}

.separator span:first-child,
.separator span:last-child {
  height: 1px;
  background: #eaeaea;
  flex: 1;
}

.form-group {
  margin-bottom: 17px;
}

.form-group label {
  display: block;
  font-size: 13px;
  font-weight: 550;
  margin-bottom: 8px;
}

.form-group input {
  width: 100%;
  height: 46px;
  padding: 0 13px;
  border: 1px solid #e3e3e3;
  border-radius: 7px;
  outline: none;
  font-size: 14px;
  color: #171717;
  background: #fff;
  transition: border .2s, box-shadow .2s;
}

.form-group input:focus {
  border-color: #888;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, .04);
}

.form-group input::placeholder {
  color: #b2b2b2;
}

.password-wrapper {
  position: relative;
}

.password-wrapper input {
  padding-right: 65px;
}

.show-password {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  border: none;
  background: none;
  color: #777;
  font-size: 12px;
  cursor: pointer;
}

.forgot-password {
  text-align: right;
  margin: -5px 0 18px;
  font-size: 12px;
}

a {
  color: #555;
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

.continue-button {
  width: 100%;
  height: 47px;
  background: #171717;
  color: white;
  border: none;
  border-radius: 7px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background .2s;
}

.continue-button:hover {
  background: #333;
}

.signup-text {
  text-align: center;
  margin-top: 25px;
  font-size: 13px;
  color: #777;
}

.signup-text a {
  color: #171717;
  font-weight: 600;
  margin-left: 4px;
}

footer {
  margin-top: 55px;
  text-align: center;
  color: #999;
  font-size: 11px;
  line-height: 1.8;
}

footer a {
  color: #666;
  text-decoration: underline;
}

@media (max-width: 480px) {
  .auth-container {
    max-width: 100%;
  }

  .logo {
    margin-bottom: 38px;
  }

  .auth-content h1 {
    font-size: 25px;
  }
}
</style>
