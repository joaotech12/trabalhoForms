<script setup>
// Resumo das respostas no estilo do Google Forms: um cartão de topo e um cartão por pergunta.
// Atualiza sozinho a cada 10 s.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { baixarExcel, buscarMinhaPesquisa, linkPublico, listarRespostas } from '@/services/api';
import { avisar, avisarErro } from '@/services/avisos';
import { contarOpcoes, respondeuPergunta, valoresDe } from '@/services/estatisticas';
import { formatarValor, plural } from '@/services/formato';
import { estaRespondida, opcoesDaPergunta } from '@/services/regras';

const props = defineProps({ id: { type: String, required: true } });
const formulario = ref(null);
const respostas = ref([]);

async function carregar() {
  try {
    [formulario.value, respostas.value] = await Promise.all([buscarMinhaPesquisa(props.id), listarRespostas(props.id)]);
  } catch (e) {
    if (!formulario.value) avisarErro(e); // nas atualizações automáticas, falha em silêncio
  }
}

// Pergunta com opções → lista de { rotulo, valor, pct }; pergunta de texto → lista de textos
const perguntas = computed(() =>
  formulario.value.perguntas.map((p) => ({
    p,
    total: respondeuPergunta(p, respostas.value),
    opcoes: opcoesDaPergunta(p).length ? contarOpcoes(p, respostas.value) : null,
    textos: valoresDe(p, respostas.value).filter(estaRespondida).map(formatarValor),
  })),
);

function copiarLink() {
  navigator.clipboard
    .writeText(linkPublico(props.id))
    .then(() => avisar('Link copiado!'))
    .catch(() => window.prompt('Copie o link:', linkPublico(props.id)));
}

let relogio;
onMounted(() => {
  carregar();
  relogio = setInterval(carregar, 10000);
});
onBeforeUnmount(() => clearInterval(relogio));
</script>

<template>
  <main v-if="formulario" class="fundo" :style="{ '--cor': formulario.tema.corPrimaria }">
    <div class="coluna">
      <RouterLink to="/" class="voltar">← Voltar</RouterLink>

      <section class="cartao topo">
        <h1>{{ formulario.titulo }}</h1>
        <div class="linha">
          <h2>{{ plural(respostas.length, 'resposta', 'respostas') }}</h2>
          <button @click="copiarLink">Copiar link</button>
          <button v-if="respostas.length" @click="baixarExcel(id, formulario.titulo).catch(avisarErro)">Exportar</button>
        </div>
      </section>

      <section v-for="{ p, total, opcoes, textos } in perguntas" :key="p.id" class="cartao">
        <h3>{{ p.titulo }}</h3>
        <small>{{ plural(total, 'resposta', 'respostas') }}</small>

        <div v-for="o in opcoes" :key="o.rotulo" class="opcao">
          <span>{{ o.rotulo }}</span>
          <div class="trilho"><div :style="{ width: o.pct + '%' }"></div></div>
          <span class="valor">{{ o.valor }} ({{ o.pct }}%)</span>
        </div>

        <p v-for="(t, i) in opcoes ? [] : textos" :key="i" class="texto">{{ t }}</p>
      </section>
    </div>
  </main>
</template>

<style scoped>
.fundo { min-height: 100vh; padding: 24px 16px 60px; background: color-mix(in srgb, var(--cor) 12%, #fff); color: #202124; }
.coluna { max-width: 720px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
.voltar { color: #5f6368; font-size: 0.9rem; text-decoration: none; }

.cartao { background: #fff; border: 1px solid #dadce0; border-radius: 8px; padding: 24px; }
.topo { border-top: 10px solid var(--cor); }
h1 { margin: 0 0 16px; font-size: 1.8rem; font-weight: 400; }
h2 { flex: 1; margin: 0; font-size: 1.1rem; font-weight: 400; color: #5f6368; }
h3 { margin: 0; font-size: 1rem; font-weight: 400; }
small { display: block; margin: 4px 0 16px; color: #5f6368; }
.linha { display: flex; align-items: center; gap: 4px; }
button { border: 0; background: none; font: inherit; font-size: 0.85rem; color: var(--cor); padding: 6px 10px; border-radius: 4px; cursor: pointer; }
button:hover { background: #f1f3f4; }

.opcao { display: grid; grid-template-columns: 30% 1fr 80px; align-items: center; gap: 12px; margin-bottom: 10px; font-size: 0.9rem; }
.trilho { height: 20px; background: #f1f3f4; }
.trilho div { height: 100%; background: var(--cor); transition: width 0.4s; }
.valor { text-align: right; color: #5f6368; font-size: 0.8rem; }

.texto { margin: 0 0 4px; padding: 10px 12px; background: #f8f9fa; border-radius: 4px; font-size: 0.9rem; white-space: pre-line; overflow-wrap: anywhere; }
</style>
