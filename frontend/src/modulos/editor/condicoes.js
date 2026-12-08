// Ajudantes das condições ("mostrar esta pergunta só se...") usados no editor.
// A regra que decide se a pergunta aparece fica em services/regras.js (igual à da API).
import { OPERADORES, operadoresDoTipo, opcoesDaPergunta } from '@/services/regras';

export const TIPOS_NUMERICOS = ['nps', 'csat', 'numero'];

// Valor inicial da condição, de acordo com a pergunta de origem
export function valorPadrao(origem) {
  if (!origem) return '';
  if (origem.tipo === 'nps') return 7;
  if (origem.tipo === 'csat') return 4;
  return opcoesDaPergunta(origem)[0] ?? '';
}

export function novaCondicao(origem) {
  return { perguntaId: origem.id, operador: operadoresDoTipo(origem.tipo)[0], valor: valorPadrao(origem) };
}

// Frase da regra para mostrar na página, ex.: "“Nota” é menor que 7"
export function descreverRegra(pergunta, anteriores) {
  const frases = (pergunta.condicoes ?? []).map((c) => {
    const origem = anteriores.find((a) => a.id === c.perguntaId);
    const nome = origem ? `“${origem.titulo || 'sem enunciado'}”` : '(pergunta removida)';
    const operador = OPERADORES.find((o) => o.valor === c.operador)?.rotulo ?? '';
    return c.operador === 'respondida' ? `${nome} ${operador}` : `${nome} ${operador} ${c.valor}`;
  });
  return frases.join(pergunta.logica === 'qualquer' ? ' ou ' : ' e ');
}
