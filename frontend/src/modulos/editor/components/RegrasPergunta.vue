<script setup>
// "Mostrar esta pergunta só se...": as condições da pergunta selecionada.
// Versão simples; na parte (e) do editor vira uma frase com popover.
import { computed, ref } from 'vue';
import { GitBranch, X } from 'lucide-vue-next';
import { OPERADORES, operadoresDoTipo, opcoesDaPergunta } from '@/services/regras';
import { TIPOS_NUMERICOS, novaCondicao, valorPadrao } from '../condicoes';

const props = defineProps({
  pergunta: { type: Object, required: true },
  anteriores: { type: Array, default: () => [] }, // só perguntas que vêm antes podem ser usadas
});

const condicoes = computed(() => props.pergunta.condicoes ?? []);
const aberto = ref(condicoes.value.length > 0);

const origemDe = (c) => props.anteriores.find((a) => a.id === c.perguntaId);
const operadoresDe = (c) => OPERADORES.filter((o) => operadoresDoTipo(origemDe(c)?.tipo ?? 'texto').includes(o.valor));
const opcoesDe = (c) => (origemDe(c) ? opcoesDaPergunta(origemDe(c)) : []);
const numerica = (c) => TIPOS_NUMERICOS.includes(origemDe(c)?.tipo);

function adicionar() {
  props.pergunta.condicoes = [...condicoes.value, novaCondicao(props.anteriores.at(-1))];
}

function trocarOrigem(c, id) {
  const origem = props.anteriores.find((a) => a.id === id);
  Object.assign(c, { perguntaId: id, operador: operadoresDoTipo(origem.tipo)[0], valor: valorPadrao(origem) });
}

function remover(i) {
  props.pergunta.condicoes.splice(i, 1);
}
</script>

<template>
  <section v-if="anteriores.length" class="regras" aria-label="Lógica da pergunta">
    <button v-if="!aberto" type="button" class="regras__abrir" @click="aberto = true">
      <GitBranch :size="14" aria-hidden="true" />
      Lógica: mostrar só se…
    </button>

    <template v-else>
      <p class="regras__titulo">Mostrar esta pergunta só se</p>

      <div v-for="(c, i) in condicoes" :key="i" class="regras__condicao">
        <select :value="c.perguntaId" aria-label="Pergunta" @change="trocarOrigem(c, $event.target.value)">
          <option v-for="(a, n) in anteriores" :key="a.id" :value="a.id">{{ n + 1 }}. {{ a.titulo || 'Sem enunciado' }}</option>
        </select>
        <select v-model="c.operador" aria-label="Comparação">
          <option v-for="o in operadoresDe(c)" :key="o.valor" :value="o.valor">{{ o.rotulo }}</option>
        </select>
        <template v-if="c.operador !== 'respondida'">
          <select v-if="opcoesDe(c).length" v-model="c.valor" aria-label="Resposta">
            <option v-for="o in opcoesDe(c)" :key="o" :value="numerica(c) ? Number(o) : o">{{ o }}</option>
          </select>
          <input v-else-if="numerica(c)" v-model.number="c.valor" type="number" aria-label="Valor" />
          <input v-else v-model="c.valor" placeholder="texto" aria-label="Texto" />
        </template>
        <button type="button" class="regras__remover" aria-label="Remover condição" @click="remover(i)">
          <X :size="14" aria-hidden="true" />
        </button>
      </div>

      <label v-if="condicoes.length > 1" class="regras__logica">
        Mostrar quando
        <select v-model="pergunta.logica">
          <option value="todas">todas forem verdadeiras (e)</option>
          <option value="qualquer">qualquer uma for verdadeira (ou)</option>
        </select>
      </label>

      <button type="button" class="regras__abrir" @click="adicionar">+ Condição</button>
    </template>
  </section>
</template>

<style scoped>
.regras { display: flex; flex-direction: column; gap: var(--espaco-2); font-size: 0.88rem; }
.regras__titulo { margin: 0; font-weight: 600; }

.regras__abrir {
  display: inline-flex;
  align-items: center;
  gap: var(--espaco-2);
  width: fit-content;
  padding: var(--espaco-1) var(--espaco-2);
  border: 0;
  border-radius: var(--canto);
  background: transparent;
  color: var(--cor-texto-suave);
  font: inherit;
  cursor: pointer;
}
.regras__abrir:hover { background: var(--cor-fundo-suave); color: var(--cor-texto); }

.regras__condicao { display: grid; grid-template-columns: 1.4fr 1fr 1fr auto; gap: var(--espaco-2); align-items: center; }
.regras__condicao select,
.regras__condicao input,
.regras__logica select { padding: 6px 8px; border-color: var(--cor-borda); font-size: 0.85rem; }

.regras__remover {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--cor-texto-suave);
  cursor: pointer;
}
.regras__remover:hover { background: var(--cor-fundo-suave); color: var(--cor-perigo); }

.regras__logica { display: flex; align-items: center; gap: var(--espaco-2); }

@media (max-width: 640px) {
  .regras__condicao { grid-template-columns: 1fr; }
}
</style>
