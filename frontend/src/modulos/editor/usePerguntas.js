// Ações sobre a lista de perguntas do editor: adicionar, duplicar, excluir, mover e trocar o tipo.
// "formulario" é uma função que devolve o formulário aberto; "selecionada" guarda o id da pergunta ativa.
import { avisar } from '@/services/avisos';
import { gerarId, novaPergunta, temOpcoesEditaveis } from '@/services/tipos';

export function usePerguntas(formulario, selecionada) {
  const lista = () => formulario().perguntas;
  const posicao = (id) => lista().findIndex((p) => p.id === id);

  // A nova pergunta entra logo depois da selecionada (ou no fim)
  function adicionar(tipo) {
    const i = posicao(selecionada.value);
    const nova = novaPergunta(tipo);
    lista().splice(i >= 0 ? i + 1 : lista().length, 0, nova);
    selecionada.value = nova.id;
  }

  function duplicar(id) {
    const i = posicao(id);
    const copia = JSON.parse(JSON.stringify(lista()[i]));
    copia.id = gerarId();
    lista().splice(i + 1, 0, copia);
    selecionada.value = copia.id;
  }

  function excluir(id) {
    const i = posicao(id);
    lista().splice(i, 1);
    if (formulario().perguntaRamificacao === id) formulario().perguntaRamificacao = null;
    if (selecionada.value === id) selecionada.value = lista()[Math.max(0, i - 1)]?.id ?? null;
    limparCondicoes();
  }

  // passo: -1 sobe, 1 desce
  function mover(id, passo) {
    const de = posicao(id);
    const para = de + passo;
    if (para < 0 || para >= lista().length) return;
    const [pergunta] = lista().splice(de, 1);
    lista().splice(para, 0, pergunta);
    limparCondicoes();
  }

  function trocarTipo(pergunta, tipo) {
    pergunta.tipo = tipo;
    if (temOpcoesEditaveis(tipo) && !pergunta.opcoes?.length) pergunta.opcoes = ['Opção 1', 'Opção 2'];
  }

  // Uma condição só pode olhar para perguntas anteriores: depois de mover ou excluir, tira as que ficaram inválidas
  function limparCondicoes() {
    const vistas = new Set();
    let removidas = 0;
    for (const p of lista()) {
      const antes = p.condicoes?.length ?? 0;
      p.condicoes = (p.condicoes ?? []).filter((c) => vistas.has(c.perguntaId));
      removidas += antes - p.condicoes.length;
      vistas.add(p.id);
    }
    if (removidas) avisar(`${removidas} condição(ões) removida(s): dependiam de perguntas que agora vêm depois.`, 'info', 6000);
  }

  return { adicionar, duplicar, excluir, mover, trocarTipo };
}
