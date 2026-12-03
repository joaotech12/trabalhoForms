<script setup>
// Janela "Criar formulário": em branco ou a partir de um modelo pronto.
// Usa o <dialog> do próprio HTML, que já trata Esc, foco e o fundo escuro.
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { FilePlus, X } from 'lucide-vue-next';
import { MODELOS } from '@/services/modelos';

const router = useRouter();
const janela = ref(null);

const abrir = () => janela.value.showModal();
const fechar = () => janela.value.close();
defineExpose({ abrir });

function criar(modelo) {
  fechar();
  router.push(modelo ? { path: '/formularios/novo', query: { modelo } } : '/formularios/novo');
}

// Clicar no fundo escuro (fora da caixa) também fecha
function cliqueNoFundo(e) {
  if (e.target === janela.value) fechar();
}
</script>

<template>
  <dialog ref="janela" class="janela" aria-labelledby="titulo-criar" @click="cliqueNoFundo">
    <div class="janela__caixa">
      <header class="janela__topo">
        <h2 id="titulo-criar" class="titulo-formulado">Por onde começar?</h2>
        <button type="button" class="janela__fechar" aria-label="Fechar" @click="fechar">
          <X :size="18" aria-hidden="true" />
        </button>
      </header>

      <button type="button" class="opcao opcao--branco" @click="criar()">
        <FilePlus :size="20" aria-hidden="true" />
        <span>
          <strong>Página em branco</strong>
          <small>Escreva do seu jeito, pergunta por pergunta</small>
        </span>
      </button>

      <h3 class="janela__subtitulo">Ou use um modelo pronto</h3>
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
    </div>
  </dialog>
</template>

<style scoped>
.janela {
  width: min(560px, calc(100% - 2 * var(--espaco-4)));
  max-height: 85vh;
  padding: 0;
  border: 0;
  border-radius: var(--canto-grande);
  box-shadow: var(--sombra-flutuante);
  background: var(--cor-papel);
  color: var(--cor-texto);
}
.janela::backdrop { background: rgb(0 0 0 / 0.3); }

.janela__caixa { display: flex; flex-direction: column; gap: var(--espaco-4); padding: var(--espaco-6); }
.janela__topo { display: flex; align-items: center; justify-content: space-between; }
.janela__topo h2 { font-size: 1.5rem; }
.janela__subtitulo { margin-top: var(--espaco-2); font-size: 0.85rem; font-weight: 500; color: var(--cor-texto-suave); }

.janela__fechar {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: var(--canto);
  background: transparent;
  color: var(--cor-texto-suave);
  cursor: pointer;
}
.janela__fechar:hover { background: var(--cor-fundo-suave); color: var(--cor-texto); }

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
