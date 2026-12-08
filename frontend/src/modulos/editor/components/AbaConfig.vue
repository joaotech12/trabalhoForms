<script setup>
// Aba "Config": modo de exibição, Excel por ramificação, tela final e recebimento de respostas.
import { computed } from 'vue';
import { linkPublico } from '@/services/api';
import { opcoesDaPergunta } from '@/services/regras';
import { TIPOS_DE_GRUPO } from '@/services/tipos';

const props = defineProps({
  formulario: { type: Object, required: true },
  id: { type: String, default: '' },
  linkFinalInvalido: { type: Boolean, default: false },
});

const perguntasDeRamo = computed(() => props.formulario.perguntas.filter((p) => TIPOS_DE_GRUPO.includes(p.tipo)));
</script>

<template>
  <section class="grade" aria-label="Configurações">
    <div class="cartao">
      <h2>Como as perguntas aparecem</h2>
      <div class="modos">
        <button type="button" class="modo" :class="{ ativo: formulario.modo === 'conversacional' }" @click="formulario.modo = 'conversacional'">
          <b>Conversacional</b>
          <small>Uma pergunta por vez, com transições, Enter para avançar e letras (A, B, C) para escolher.</small>
        </button>
        <button type="button" class="modo" :class="{ ativo: formulario.modo === 'classico' }" @click="formulario.modo = 'classico'">
          <b>Clássico</b>
          <small>Todas as perguntas numa página com rolagem, como um formulário tradicional.</small>
        </button>
      </div>
    </div>

    <div class="cartao">
      <h2>Excel com abas por ramificação</h2>
      <p class="suave pequeno" style="margin-bottom: 10px">
        Além das abas "Resumo" e "Todas as respostas", o Excel ganha uma aba para cada opção da pergunta escolhida.
      </p>
      <select v-model="formulario.perguntaRamificacao">
        <option :value="null">Não separar em abas</option>
        <option v-for="p in perguntasDeRamo" :key="p.id" :value="p.id">
          {{ p.titulo || 'Pergunta sem enunciado' }} ({{ opcoesDaPergunta(p).length }} abas)
        </option>
      </select>
    </div>

    <div class="cartao coluna">
      <h2>Tela final</h2>
      <label class="campo">
        <span>Mensagem de agradecimento</span>
        <input v-model="formulario.mensagemFinal" maxlength="500" placeholder="Obrigado! Sua resposta foi registrada." />
      </label>
      <div class="duas">
        <label class="campo">
          <span>Botão com link (opcional)</span>
          <input v-model.trim="formulario.tema.linkFinal" placeholder="https://seusite.com.br" />
        </label>
        <label class="campo">
          <span>Texto do botão</span>
          <input v-model="formulario.tema.textoLinkFinal" maxlength="40" placeholder="Voltar ao site" />
        </label>
      </div>
      <p v-if="linkFinalInvalido" class="aviso-campo">O link precisa começar com http:// ou https://</p>
      <label v-if="formulario.tema.linkFinal" class="interruptor">
        <input v-model="formulario.tema.redirecionar" type="checkbox" />
        <span class="trilho"></span>
        Abrir o link sozinho 3 segundos depois de enviar
      </label>
    </div>

    <div class="cartao">
      <h2>Recebimento de respostas</h2>
      <label class="interruptor">
        <input v-model="formulario.ativo" type="checkbox" />
        <span class="trilho"></span>
        {{ formulario.ativo ? 'Aberto: o link aceita respostas' : 'Fechado: o link não aceita respostas' }}
      </label>
      <p v-if="id" class="suave pequeno" style="margin-top: 12px">
        Link público: <a :href="`/f/${id}`" target="_blank" rel="noopener">{{ linkPublico(id) }}</a>
      </p>
      <p v-else class="suave pequeno" style="margin-top: 12px">O link aparece assim que você começar a escrever o formulário.</p>
    </div>
  </section>
</template>

<style scoped>
.modos { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.modo { text-align: left; display: flex; flex-direction: column; gap: 6px; padding: 14px; border: 1.5px solid var(--borda); border-radius: 12px; background: #fff; cursor: pointer; font: inherit; }
.modo small { color: var(--texto-suave); line-height: 1.4; }
.modo.ativo { border-color: var(--cor-texto); background: var(--cor-fundo-suave); }
.coluna { display: flex; flex-direction: column; gap: 12px; }
.coluna h2 { margin-bottom: 0; }
.duas { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.aviso-campo { color: #b45309; font-size: 0.82rem; }

@media (max-width: 600px) {
  .modos,
  .duas { grid-template-columns: 1fr; }
}
</style>
