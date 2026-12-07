<script setup>
// Respostas de uma pesquisa, copiando o jeito do Google Forms:
// barra no topo (Perguntas | Respostas), cartão com o total e as abas Resumo | Individual,
// e um cartão por pergunta. Atualiza sozinho a cada 10 s.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import GraficoBarras from '@/components/GraficoBarras.vue';
import GraficoColunas from '@/components/GraficoColunas.vue';
import GraficoPizza from '@/components/GraficoPizza.vue';
import { baixarExcel, buscarFormulario, excluirResposta, linkPublico, listarRespostas } from '@/services/api';
import { avisar, avisarErro } from '@/services/avisos';
import { contarOpcoes, respondeuPergunta, valoresDe } from '@/services/estatisticas';
import { formatarData, formatarValor, plural } from '@/services/formato';
import { estaRespondida, opcoesDaPergunta } from '@/services/regras';

const props = defineProps({ id: { type: String, required: true } });

const formulario = ref(null);
const respostas = ref([]); // da mais nova para a mais antiga
const carregando = ref(true);
const erro = ref('');
const aba = ref('resumo');
const indice = ref(0); // resposta mostrada na aba Individual
let relogio = null;

async function carregar(silencioso = false) {
  try {
    const [f, r] = await Promise.all([buscarFormulario(props.id), listarRespostas(props.id)]);
    formulario.value = f;
    respostas.value = r;
    if (indice.value >= r.length) indice.value = Math.max(0, r.length - 1);
    erro.value = '';
  } catch (e) {
    if (!silencioso) erro.value = e.message;
  } finally {
    carregando.value = false;
  }
}

// Qual gráfico cada tipo usa (o mesmo critério do Google Forms)
function grafico(p) {
  if (['unica', 'lista', 'simnao'].includes(p.tipo)) return 'pizza';
  if (['nps', 'csat'].includes(p.tipo)) return 'colunas';
  if (opcoesDaPergunta(p).length) return 'barras'; // múltipla escolha
  return 'textos';
}

const resumos = computed(() =>
  formulario.value.perguntas.map((p) => {
    const tipo = grafico(p);
    return {
      p,
      tipo,
      total: respondeuPergunta(p, respostas.value),
      itens: tipo === 'textos' ? valoresDe(p, respostas.value).filter(estaRespondida).map(formatarValor) : contarOpcoes(p, respostas.value),
    };
  }),
);

const atual = computed(() => respostas.value[indice.value] ?? null);
const irPara = (i) => (indice.value = Math.min(Math.max(i, 0), respostas.value.length - 1));

async function apagar(resposta) {
  if (!window.confirm('Excluir esta resposta? Isso não pode ser desfeito.')) return;
  try {
    await excluirResposta(resposta.id);
    respostas.value = respostas.value.filter((r) => r.id !== resposta.id);
    irPara(indice.value);
    avisar('Resposta excluída');
  } catch (e) {
    avisarErro(e);
  }
}

async function exportar() {
  try {
    await baixarExcel(props.id, formulario.value.titulo);
  } catch (e) {
    avisarErro(e);
  }
}

async function copiarLink() {
  try {
    await navigator.clipboard.writeText(linkPublico(props.id));
    avisar('Link copiado!');
  } catch {
    window.prompt('Copie o link:', linkPublico(props.id));
  }
}

onMounted(() => {
  carregar();
  relogio = setInterval(() => carregar(true), 10000);
});
onBeforeUnmount(() => clearInterval(relogio));
</script>

<template>
  <div v-if="carregando" class="carregando"><div class="girando"></div>Carregando...</div>

  <main v-else-if="erro" class="pagina">
    <div class="cartao vazio">
      <p>{{ erro }}</p>
      <RouterLink to="/" class="botao" style="margin-top: 14px">Voltar ao painel</RouterLink>
    </div>
  </main>

  <div v-else class="tela" :style="{ '--cor': formulario.tema.corPrimaria }">
    <!-- Barra do topo, como no Google Forms -->
    <header class="barra-topo">
      <div class="titulo">
        <RouterLink to="/" class="voltar" title="Voltar ao painel">←</RouterLink>
        <span>{{ formulario.titulo }}</span>
      </div>
      <nav class="abas-topo">
        <RouterLink :to="`/formularios/${id}/editar`">Perguntas</RouterLink>
        <a class="ativa">Respostas <small v-if="respostas.length">{{ respostas.length }}</small></a>
      </nav>
    </header>

    <main class="coluna">
      <!-- Cartão do total -->
      <section class="cartao-g">
        <div class="cabeca">
          <h1>{{ plural(respostas.length, 'resposta', 'respostas') }}</h1>
          <button class="acao" @click="copiarLink">Copiar link</button>
          <button v-if="respostas.length" class="acao" @click="exportar">Exportar</button>
        </div>
        <nav v-if="respostas.length" class="abas">
          <button :class="{ ativa: aba === 'resumo' }" @click="aba = 'resumo'">Resumo</button>
          <button :class="{ ativa: aba === 'individual' }" @click="aba = 'individual'">Individual</button>
        </nav>
        <p v-else class="aguardando">Aguardando respostas</p>
      </section>

      <!-- Resumo: um cartão por pergunta -->
      <template v-if="respostas.length && aba === 'resumo'">
        <section v-for="r in resumos" :key="r.p.id" class="cartao-g">
          <h2>{{ r.p.titulo }}</h2>
          <p class="contagem">{{ plural(r.total, 'resposta', 'respostas') }}</p>
          <GraficoPizza v-if="r.tipo === 'pizza'" :itens="r.itens" />
          <GraficoColunas v-else-if="r.tipo === 'colunas'" :itens="r.itens" :cor="formulario.tema.corPrimaria" />
          <GraficoBarras v-else-if="r.tipo === 'barras'" :itens="r.itens" :cor="formulario.tema.corPrimaria" />
          <ul v-else class="textos">
            <li v-for="(t, i) in r.itens" :key="i">{{ t }}</li>
          </ul>
        </section>
      </template>

      <!-- Individual: navegação e uma pergunta por cartão -->
      <template v-if="atual && aba === 'individual'">
        <section class="cartao-g navegacao">
          <button class="seta" :disabled="indice === 0" @click="irPara(indice - 1)">‹</button>
          <span>{{ indice + 1 }} de {{ respostas.length }}</span>
          <button class="seta" :disabled="indice === respostas.length - 1" @click="irPara(indice + 1)">›</button>
          <span class="data">{{ formatarData(atual.criadoEm) }}</span>
          <button class="acao perigo" @click="apagar(atual)">Excluir</button>
        </section>
        <section v-for="p in formulario.perguntas" :key="p.id" class="cartao-g">
          <h2>{{ p.titulo }}</h2>
          <p class="resposta" :class="{ sem: !estaRespondida(atual.dados?.[p.id]) }">
            {{ estaRespondida(atual.dados?.[p.id]) ? formatarValor(atual.dados[p.id]) : 'Sem resposta' }}
          </p>
        </section>
      </template>
    </main>
  </div>
</template>

<style scoped>
/* Fundo claro na cor da pesquisa (o Google usa um lilás bem suave) */
.tela { min-height: 100vh; background: color-mix(in srgb, var(--cor) 10%, #fff); color: #202124; }

.barra-topo { background: #fff; border-bottom: 1px solid #e0e0e0; }
.titulo { display: flex; align-items: center; gap: 12px; padding: 12px 20px 0; font-size: 1.1rem; }
.voltar { color: #5f6368; text-decoration: none; font-size: 1.2rem; }
.abas-topo { display: flex; justify-content: center; gap: 24px; }
.abas-topo a { padding: 10px 6px; font-size: 0.9rem; color: #5f6368; text-decoration: none; border-bottom: 3px solid transparent; cursor: pointer; }
.abas-topo a.ativa { color: var(--cor); border-bottom-color: var(--cor); font-weight: 500; }
.abas-topo small { background: var(--cor); color: #fff; border-radius: 10px; padding: 1px 7px; font-size: 0.7rem; margin-left: 4px; }

.coluna { max-width: 770px; margin: 0 auto; padding: 12px 16px 60px; display: flex; flex-direction: column; gap: 12px; }

.cartao-g { background: #fff; border: 1px solid #dadce0; border-radius: 8px; padding: 24px; }
.cartao-g h2 { margin: 0; font-size: 1rem; font-weight: 400; }
.contagem { margin: 4px 0 20px; font-size: 0.75rem; color: #5f6368; }

.cabeca { display: flex; align-items: center; gap: 4px; }
.cabeca h1 { flex: 1; margin: 0; font-size: 1.75rem; font-weight: 400; }
.acao { border: 0; background: none; font: inherit; font-size: 0.85rem; color: var(--cor); padding: 8px 12px; border-radius: 4px; cursor: pointer; }
.acao:hover { background: #f1f3f4; }
.acao.perigo { color: #d93025; }
.aguardando { margin: 16px 0 0; color: #5f6368; font-size: 0.9rem; }

.abas { display: flex; justify-content: center; gap: 24px; margin: 16px -24px -24px; border-top: 1px solid #f1f3f4; }
.abas button { border: 0; background: none; font: inherit; font-size: 0.9rem; color: #5f6368; padding: 12px 6px; cursor: pointer; border-bottom: 3px solid transparent; }
.abas button.ativa { color: var(--cor); border-bottom-color: var(--cor); font-weight: 500; }

/* Respostas de texto: caixinhas cinza, uma embaixo da outra */
.textos { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; max-height: 300px; overflow-y: auto; }
.textos li { background: #f8f9fa; border-radius: 4px; padding: 10px 12px; font-size: 0.875rem; white-space: pre-line; overflow-wrap: anywhere; }

.navegacao { display: flex; align-items: center; gap: 6px; padding: 12px 16px; }
.seta { border: 0; background: none; font-size: 1.4rem; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; color: #5f6368; }
.seta:hover:not(:disabled) { background: #f1f3f4; }
.seta:disabled { opacity: 0.3; cursor: default; }
.data { flex: 1; text-align: right; font-size: 0.8rem; color: #5f6368; margin-right: 8px; }

.resposta { margin: 14px 0 0; padding-bottom: 6px; border-bottom: 1px dotted #dadce0; font-size: 0.9rem; white-space: pre-line; overflow-wrap: anywhere; }
.resposta.sem { color: #9aa0a6; }
</style>
