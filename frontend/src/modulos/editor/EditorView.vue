<script setup>
// Editor de formulário: barra do topo, abas (Editar · Aparência · Respostas · Config) e janelas.
// A lógica de carregar, salvar e publicar fica em useEditor.js.
import { nextTick, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import PersonalizacaoTema from '@/components/PersonalizacaoTema.vue';
import AbaConfig from './components/AbaConfig.vue';
import AbaEditar from './components/AbaEditar.vue';
import BarraEditor from './components/BarraEditor.vue';
import JanelaPrevia from './components/JanelaPrevia.vue';
import JanelaPublicar from './components/JanelaPublicar.vue';
import PreviaFormulario from './components/PreviaFormulario.vue';
import { useEditor } from './useEditor';

const props = defineProps({ id: { type: String, default: '' } });
const rota = useRoute();
const router = useRouter();

const ABAS = [
  { valor: 'editar', rotulo: 'Editar' },
  { valor: 'aparencia', rotulo: 'Aparência' },
  { valor: 'config', rotulo: 'Config' },
];
const aba = ref('editar');
const selecionada = ref(null);
const janelaPublicar = ref(null);
const janelaPrevia = ref(null);

const { formulario, carregando, erroCarga, salvando, alterado, linkFinalInvalido, salvar, publicar } = useEditor(props, {
  // Mostra onde está o problema que impediu o salvamento
  async aoProblema({ aba: abaDoProblema, perguntaId }) {
    aba.value = abaDoProblema;
    if (!perguntaId) return;
    selecionada.value = perguntaId;
    await nextTick();
    document.getElementById(`pergunta-${perguntaId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  },
});

// Ao terminar de carregar: seleciona a 1ª pergunta e, se acabou de publicar (?publicado=1), mostra o link
watch(carregando, async (aindaCarregando) => {
  if (aindaCarregando || !formulario.value) return;
  selecionada.value = formulario.value.perguntas[0]?.id ?? null;
  if (rota.query.publicado) {
    await nextTick();
    janelaPublicar.value.abrir();
    router.replace({ query: {} });
  }
});

async function aoPublicar() {
  // Formulário novo: publicar cria e muda de endereço; a janela abre na tela nova (watch acima)
  if ((await publicar()) && props.id) janelaPublicar.value.abrir();
}
</script>

<template>
  <p v-if="carregando" class="editor__aviso">Abrindo seu formulário…</p>

  <section v-else-if="erroCarga" class="editor__erro" role="alert">
    <h2 class="titulo-formulado">Algo deu errado</h2>
    <p>{{ erroCarga }}</p>
    <RouterLink to="/">Voltar para seus formulários</RouterLink>
  </section>

  <div v-else class="editor">
    <div class="editor__topo">
      <BarraEditor
        :titulo="formulario.titulo"
        :publicado="formulario.ativo"
        :alterado="alterado"
        :salvando="salvando"
        @salvar="salvar()"
        @publicar="aoPublicar"
        @compartilhar="janelaPublicar.abrir()"
        @previa="janelaPrevia.abrir()"
      />

      <nav class="editor__abas" aria-label="Seções do formulário">
        <button
          v-for="a in ABAS"
          :key="a.valor"
          type="button"
          class="editor__aba"
          :aria-current="aba === a.valor ? 'page' : undefined"
          @click="aba = a.valor"
        >
          {{ a.rotulo }}
        </button>
        <!-- Respostas ainda é a tela antiga do dashboard; vira aba de verdade na etapa das respostas -->
        <RouterLink v-if="id" :to="`/formularios/${id}/dashboard`" class="editor__aba">Respostas</RouterLink>
      </nav>
    </div>

    <main class="editor__conteudo" :class="{ 'editor__conteudo--largo': aba === 'aparencia' }">
      <AbaEditar v-if="aba === 'editar'" v-model:selecionada="selecionada" :formulario="formulario" />

      <div v-else-if="aba === 'aparencia'" class="aparencia">
        <PersonalizacaoTema :tema="formulario.tema" />
        <PreviaFormulario class="aparencia__previa" :formulario="formulario" altura="calc(100vh - 230px)" />
      </div>

      <AbaConfig v-else :formulario="formulario" :id="id" :link-final-invalido="linkFinalInvalido" />
    </main>

    <JanelaPublicar ref="janelaPublicar" :id="id" />
    <JanelaPrevia ref="janelaPrevia" :formulario="formulario" />
  </div>
</template>

<style scoped>
.editor { min-height: calc(100vh - 53px); background: var(--cor-papel); color: var(--cor-texto); }

/* Barra e abas ficam presas logo abaixo do topo do sistema (53px) */
.editor__topo {
  position: sticky;
  top: 53px;
  z-index: 15;
  background: var(--cor-papel);
  border-bottom: 1px solid var(--cor-borda);
}

.editor__abas { display: flex; gap: var(--espaco-1); padding: 0 var(--espaco-6); overflow-x: auto; }
.editor__aba {
  padding: var(--espaco-2) var(--espaco-3);
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--cor-texto-suave);
  font: inherit;
  font-size: 0.92rem;
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
}
.editor__aba:hover { color: var(--cor-texto); }
.editor__aba[aria-current='page'] { color: var(--cor-texto); border-bottom-color: var(--cor-caneta); }

.editor__conteudo { max-width: 760px; margin: 0 auto; padding: var(--espaco-8) var(--espaco-4) var(--espaco-12); }
.editor__conteudo--largo { max-width: 1400px; }

/* Aparência: painel de personalização à esquerda e prévia ao vivo à direita */
.aparencia { display: grid; grid-template-columns: minmax(0, 1fr) minmax(360px, 1fr); gap: var(--espaco-6); align-items: start; }
.aparencia__previa { position: sticky; top: 150px; }

.editor__aviso { padding: var(--espaco-12); color: var(--cor-texto-suave); text-align: center; }
.editor__erro { display: flex; flex-direction: column; align-items: center; gap: var(--espaco-3); padding: var(--espaco-12) var(--espaco-4); text-align: center; }

@media (max-width: 1000px) {
  .aparencia { grid-template-columns: 1fr; }
  .aparencia__previa { position: static; }
}
@media (max-width: 700px) {
  .editor__abas { padding: 0 var(--espaco-4); }
}
</style>
