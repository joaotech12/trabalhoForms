<script setup>
// Tela "Minha conta": quem está logado vê os próprios dados e muda o nome e a senha.
// E-mail e perfil só aparecem: o perfil quem troca é o administrador.
import { ehAdmin, sessao } from '@/services/sessao';
import SecaoNome from './components/SecaoNome.vue';
import SecaoSenha from './components/SecaoSenha.vue';
import './conta.css';
</script>

<template>
  <main class="conta">
    <div class="conta__conteudo">
      <header class="conta__topo">
        <h1 class="titulo-formulado">Minha <span class="marca-texto">conta</span></h1>
        <p class="conta__subtitulo">Tudo certo por aqui? Ajuste seu nome ou troque a senha quando quiser.</p>
      </header>

      <dl v-if="sessao.usuario" class="dados">
        <div class="dados__item">
          <dt>E-mail</dt>
          <dd>{{ sessao.usuario.email }}</dd>
        </div>
        <div class="dados__item">
          <dt>Perfil</dt>
          <dd>
            <span class="dados__perfil" :class="{ 'dados__perfil--admin': ehAdmin }">{{ ehAdmin ? 'Admin' : 'Usuário' }}</span>
          </dd>
        </div>
      </dl>

      <SecaoNome />
      <SecaoSenha />
    </div>
  </main>
</template>

<style scoped>
.conta { min-height: calc(100vh - 53px); background: var(--cor-papel); color: var(--cor-texto); }
.conta__conteudo {
  display: flex;
  flex-direction: column;
  gap: var(--espaco-6);
  max-width: 560px;
  margin: 0 auto;
  padding: var(--espaco-12) var(--espaco-4);
}
.conta__topo h1 { font-size: 2.2rem; }
.conta__subtitulo { margin-top: var(--espaco-1); color: var(--cor-texto-suave); }

/* E-mail e perfil: só leitura, separados por uma linha fina como no caderno */
.dados { display: flex; gap: var(--espaco-8); margin: 0; padding-bottom: var(--espaco-4); border-bottom: 1px solid var(--cor-borda); }
.dados__item { display: flex; flex-direction: column; gap: var(--espaco-1); min-width: 0; }
.dados dt { font-size: 0.8rem; color: var(--cor-texto-suave); }
.dados dd { margin: 0; overflow-wrap: anywhere; }
.dados__perfil {
  padding: 2px var(--espaco-2);
  border: 1px solid var(--cor-borda);
  border-radius: var(--canto);
  color: var(--cor-texto-suave);
  font-size: 0.8rem;
}
.dados__perfil--admin { border-color: var(--cor-caneta); color: var(--cor-caneta); }

@media (max-width: 600px) {
  .conta__conteudo { padding-top: var(--espaco-8); }
  .conta__topo h1 { font-size: 1.8rem; }
  .dados { flex-direction: column; gap: var(--espaco-3); }
}
</style>
