<script setup>
// Cadastro de usuários (só o administrador abre esta tela; a API também confere).
import { onMounted, reactive, ref } from 'vue';
import { alterarUsuario, criarUsuario, excluirUsuario, listarUsuarios } from '@/services/api';
import { avisar, avisarErro } from '@/services/avisos';
import { formatarData } from '@/services/formato';
import { sessao } from '@/services/sessao';

const usuarios = ref([]);
const novo = reactive({ nome: '', email: '', senha: '', perfil: 'usuario' });
const NOMES_PERFIL = { admin: 'Administrador', usuario: 'Usuário' };

async function carregar() {
  try {
    usuarios.value = await listarUsuarios();
  } catch (e) {
    avisarErro(e);
  }
}

async function cadastrar() {
  try {
    await criarUsuario({ ...novo });
    avisar(`${novo.nome} cadastrado`);
    Object.assign(novo, { nome: '', email: '', senha: '', perfil: 'usuario' });
    await carregar();
  } catch (e) {
    avisarErro(e);
  }
}

async function trocarPerfil(u, perfil) {
  try {
    await alterarUsuario(u.id, { perfil });
    avisar(`${u.nome} agora é ${NOMES_PERFIL[perfil]}`);
  } catch (e) {
    avisarErro(e);
  }
  await carregar(); // em caso de erro, o select volta ao valor certo
}

async function redefinirSenha(u) {
  const senha = window.prompt(`Nova senha para ${u.nome} (mínimo 6 caracteres):`);
  if (!senha) return;
  try {
    await alterarUsuario(u.id, { senha });
    avisar('Senha alterada');
  } catch (e) {
    avisarErro(e);
  }
}

async function excluir(u) {
  if (!window.confirm(`Excluir ${u.nome}? As pesquisas dele continuam visíveis para o administrador.`)) return;
  try {
    await excluirUsuario(u.id);
    avisar('Usuário excluído');
    await carregar();
  } catch (e) {
    avisarErro(e);
  }
}

onMounted(carregar);
</script>

<template>
  <main class="pagina">
    <div class="cabecalho">
      <div>
        <h1>Usuários</h1>
        <p class="suave">Administradores veem todas as pesquisas e cadastram usuários. Usuários veem só as próprias pesquisas.</p>
      </div>
    </div>

    <form class="cartao novo" @submit.prevent="cadastrar">
      <label class="campo"><span>Nome</span><input v-model="novo.nome" required maxlength="100" /></label>
      <label class="campo"><span>E-mail</span><input v-model="novo.email" type="email" required maxlength="150" /></label>
      <label class="campo">
        <span>Senha</span><input v-model="novo.senha" type="password" required minlength="6" autocomplete="new-password" />
      </label>
      <label class="campo">
        <span>Perfil</span>
        <select v-model="novo.perfil">
          <option value="usuario">Usuário</option>
          <option value="admin">Administrador</option>
        </select>
      </label>
      <button class="botao primario">+ Cadastrar</button>
    </form>

    <div class="tabela-rolagem" style="margin-top: 16px">
      <table>
        <thead>
          <tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Desde</th><th></th></tr>
        </thead>
        <tbody>
          <tr v-for="u in usuarios" :key="u.id">
            <td>{{ u.nome }} <span v-if="u.id === sessao.usuario?.id" class="etiqueta roxa">você</span></td>
            <td>{{ u.email }}</td>
            <td>
              <!-- Ninguém tira o próprio acesso de admin: assim sempre sobra pelo menos um -->
              <select :value="u.perfil" :disabled="u.id === sessao.usuario?.id" @change="trocarPerfil(u, $event.target.value)">
                <option value="usuario">Usuário</option>
                <option value="admin">Administrador</option>
              </select>
            </td>
            <td>{{ formatarData(u.criadoEm) }}</td>
            <td class="acoes">
              <button class="botao pequeno" @click="redefinirSenha(u)">Senha</button>
              <button v-if="u.id !== sessao.usuario?.id" class="botao pequeno perigo" @click="excluir(u)">Excluir</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </main>
</template>

<style scoped>
.novo { display: grid; grid-template-columns: 1.2fr 1.4fr 1fr 0.9fr auto; gap: 12px; align-items: end; }
.acoes { white-space: nowrap; text-align: right; }
td select { width: auto; }
@media (max-width: 900px) { .novo { grid-template-columns: 1fr; } }
</style>
