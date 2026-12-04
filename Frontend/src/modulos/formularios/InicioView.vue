<script setup>
// Página inicial: a lista "Meus formulários" e o botão para criar um novo.
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Plus, Search } from 'lucide-vue-next';
import Botao from '@/comum/components/Botao.vue';
import ItemFormulario from './components/ItemFormulario.vue';
import JanelaCriar from './components/JanelaCriar.vue';
import { useFormularios } from './useFormularios';

const router = useRouter();
const janelaCriar = ref(null);
const { formularios, visiveis, carregando, erro, busca, carregar, copiarLink, duplicar, excluir } = useFormularios();

// O que cada opção do menu "⋯" faz
const ACOES = {
  link: copiarLink,
  respostas: (formulario) => router.push(`/formularios/${formulario.id}/dashboard`),
  duplicar,
  excluir,
};

onMounted(carregar);
</script>

<template>
  <main class="inicio">
    <div class="inicio__conteudo">
      <header class="inicio__topo">
        <h1>Meus formulários</h1>
        <Botao variante="principal" @click="janelaCriar.abrir()">
          <Plus :size="16" aria-hidden="true" />
          Criar formulário
        </Botao>
      </header>

      <p v-if="carregando" class="inicio__aviso">Carregando…</p>

      <section v-else-if="erro" class="estado" role="alert">
        <p>{{ erro }}</p>
        <Botao @click="carregar">Tentar de novo</Botao>
      </section>

      <section v-else-if="!formularios.length" class="estado">
        <h2>Crie seu primeiro formulário</h2>
        <p>Comece do zero ou use um modelo pronto. Leva menos de um minuto.</p>
        <Botao variante="principal" @click="janelaCriar.abrir()">
          <Plus :size="16" aria-hidden="true" />
          Criar formulário
        </Botao>
      </section>

      <template v-else>
        <div class="busca">
          <Search :size="16" class="busca__icone" aria-hidden="true" />
          <input v-model="busca" type="search" class="busca__campo" placeholder="Buscar..." aria-label="Buscar formulário" />
        </div>

        <ul v-if="visiveis.length" class="lista">
          <ItemFormulario
            v-for="formulario in visiveis"
            :key="formulario.id"
            :formulario="formulario"
            @acao="ACOES[$event](formulario)"
          />
        </ul>
        <p v-else class="inicio__aviso">Nenhum formulário encontrado para "{{ busca }}".</p>
      </template>
    </div>

    <JanelaCriar ref="janelaCriar" />
  </main>
</template>

<style scoped>
.inicio { min-height: calc(100vh - 53px); background: var(--cor-fundo); color: var(--cor-texto); }
.inicio__conteudo { max-width: 880px; margin: 0 auto; padding: var(--espaco-12) var(--espaco-4); }

.inicio__topo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--espaco-4);
  flex-wrap: wrap;
  margin-bottom: var(--espaco-6);
}
.inicio__topo h1 { font-size: 1.6rem; font-weight: 600; }
.inicio__aviso { padding: var(--espaco-8) 0; color: var(--cor-texto-suave); text-align: center; }

.busca { position: relative; max-width: 280px; margin-bottom: var(--espaco-4); }
.busca__icone { position: absolute; top: 50%; left: var(--espaco-3); transform: translateY(-50%); color: var(--cor-texto-suave); }
.busca__campo {
  padding: var(--espaco-2) var(--espaco-3) var(--espaco-2) 36px;
  border: 1px solid var(--cor-borda);
  border-radius: var(--canto);
  background: var(--cor-fundo);
}
.busca__campo:focus { border-color: var(--cor-texto); box-shadow: none; }

.lista { display: flex; flex-direction: column; margin: 0 calc(-1 * var(--espaco-3)); padding: 0; list-style: none; }

/* Estado vazio e erro: mensagem no meio da tela */
.estado {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--espaco-3);
  padding: var(--espaco-12) var(--espaco-4);
  border: 1px dashed var(--cor-borda);
  border-radius: var(--canto-grande);
  text-align: center;
}
.estado h2 { font-size: 1.15rem; font-weight: 600; }
.estado p { color: var(--cor-texto-suave); }

@media (max-width: 600px) {
  .inicio__conteudo { padding-top: var(--espaco-6); }
  .busca { max-width: none; }
}
</style>
