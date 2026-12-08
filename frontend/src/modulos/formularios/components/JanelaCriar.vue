<script setup>
// Janela "Criar formulário": em branco ou a partir de um modelo pronto.
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { FilePlus } from 'lucide-vue-next';
import Janela from '@/comum/components/Janela.vue';
import { MODELOS } from '@/services/modelos';

const router = useRouter();
const janela = ref(null);
defineExpose({ abrir: () => janela.value.abrir() });

function criar(modelo) {
  janela.value.fechar();
  router.push(modelo ? { path: '/formularios/novo', query: { modelo } } : '/formularios/novo');
}
</script>

<template>
  <Janela ref="janela" titulo="Por onde começar?">
    <button type="button" class="opcao opcao--branco" @click="criar()">
      <FilePlus :size="20" aria-hidden="true" />
      <span>
        <strong>Página em branco</strong>
        <small>Escreva do seu jeito, pergunta por pergunta</small>
      </span>
    </button>

    <h3 class="subtitulo">Ou use um modelo pronto</h3>
    <ul class="modelos">
      <li v-for="modelo in MODELOS" :key="modelo.chave">
        <button type="button" class="opcao" @click="criar(modelo.chave)">
          <span>
            <strong>{{ modelo.nome }}</strong>
            <small>{{ modelo.resumo }}</small>
          </span>
        </button>
      </li>
    </ul>
  </Janela>
</template>

<style scoped>
.subtitulo { margin-top: var(--espaco-2); font-size: 0.85rem; font-weight: 500; color: var(--cor-texto-suave); }

.modelos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--espaco-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.opcao {
  display: flex;
  align-items: flex-start;
  gap: var(--espaco-3);
  width: 100%;
  height: 100%;
  padding: var(--espaco-3) var(--espaco-4);
  border: 1px solid var(--cor-borda);
  border-radius: var(--canto);
  background: var(--cor-fundo);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}
.opcao:hover { border-color: var(--cor-texto); background: var(--cor-fundo-suave); }
.opcao span { display: flex; flex-direction: column; gap: 2px; }
.opcao strong { font-weight: 600; }
.opcao small { font-size: 0.82rem; color: var(--cor-texto-suave); line-height: 1.4; }
.opcao--branco { align-items: center; }
</style>
