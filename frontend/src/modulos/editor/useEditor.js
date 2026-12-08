// Lógica do editor: carregar, conferir, salvar e publicar o formulário,
// mais as proteções para não perder alterações (Ctrl+S, fechar a aba, sair da página).
//
// Rascunho (não publicado): salva sozinho 1 s depois da última mudança, mesmo incompleto.
// Publicado: as mudanças só vão para o ar em "Publicar alterações", depois de conferidas,
// para quem está respondendo nunca ver uma pergunta pela metade.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { onBeforeRouteLeave, onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import { alterarFormulario, buscarMinhaPesquisa, criarFormulario } from '@/services/api';
import { avisar, avisarErro } from '@/services/avisos';
import { copiaDoModelo } from '@/services/modelos';
import { dadosParaEnvio, novoFormulario, temaCompleto, temOpcoesEditaveis } from '@/services/tipos';

const ESPERA = 1000; // ms sem mexer até salvar o rascunho
const NOVA_TENTATIVA = 5000; // ms até tentar de novo quando o salvamento falha

// props.id vazio = formulário novo. aoProblema recebe { aba, perguntaId } para a tela mostrar onde está o erro.
export function useEditor(props, { aoProblema = () => {} } = {}) {
  const rota = useRoute();
  const router = useRouter();

  const formulario = ref(null);
  const id = ref(props.id); // muda sozinho quando o formulário novo é criado no banco
  const original = ref(''); // como estava no último salvamento, para saber se mudou
  const carregando = ref(true);
  const erroCarga = ref('');
  const salvando = ref(false);
  const falhou = ref(false);
  let relogio = null;

  const texto = () => JSON.stringify(dadosParaEnvio(formulario.value));
  const alterado = computed(() => Boolean(formulario.value) && texto() !== original.value);
  const publicado = computed(() => Boolean(formulario.value?.ativo));
  // Formulário novo só vai para o banco quando tem algo escrito (quem desiste não deixa um vazio na lista)
  const temConteudo = () => formulario.value.titulo.trim() || formulario.value.perguntas.some((p) => p.titulo.trim());

  const situacao = computed(() => {
    if (falhou.value) return 'Sem conexão, tentando de novo…';
    if (publicado.value) return alterado.value ? 'Alterações não publicadas' : 'Publicado';
    if (!id.value && !temConteudo()) return 'Rascunho';
    return alterado.value || salvando.value ? 'Salvando…' : 'Rascunho salvo';
  });

  const linkFinalInvalido = computed(() => {
    const link = formulario.value?.tema.linkFinal;
    return Boolean(link) && !/^https?:\/\/\S+$/.test(link);
  });

  async function carregar() {
    carregando.value = true;
    erroCarga.value = '';
    try {
      // buscarMinhaPesquisa confere o dono: pesquisa de outro usuário = "não encontrada"
      const f = id.value ? await buscarMinhaPesquisa(id.value) : (copiaDoModelo(rota.query.modelo) ?? novoFormulario());
      f.tema = temaCompleto(f.tema); // formulários antigos ganham os campos novos do tema
      formulario.value = f;
      original.value = id.value ? texto() : '';
    } catch (e) {
      erroCarga.value = e.message;
    } finally {
      carregando.value = false;
    }
  }

  // Devolve o primeiro problema que impede publicar, ou null se está tudo certo
  function conferir() {
    const f = formulario.value;
    if (!f.titulo.trim()) return { texto: 'Dê um título para o formulário', aba: 'editar' };
    if (!f.perguntas.length) return { texto: 'Adicione pelo menos uma pergunta', aba: 'editar' };
    if (linkFinalInvalido.value) return { texto: 'O link da tela final precisa começar com http:// ou https://', aba: 'config' };
    for (const [i, p] of f.perguntas.entries()) {
      const onde = { aba: 'editar', perguntaId: p.id };
      if (!p.titulo.trim()) return { texto: `A pergunta ${i + 1} está sem enunciado`, ...onde };
      if (!temOpcoesEditaveis(p.tipo)) continue;
      const opcoes = p.opcoes.map((o) => o.trim()).filter(Boolean);
      if (!opcoes.length) return { texto: `A pergunta ${i + 1} precisa de pelo menos uma opção`, ...onde };
      if (new Set(opcoes.map((o) => o.toLowerCase())).size !== opcoes.length) {
        return { texto: `A pergunta ${i + 1} tem opções repetidas`, ...onde };
      }
    }
    return null;
  }

  // Os salvamentos entram numa fila: um só começa quando o anterior termina
  let fila = Promise.resolve();
  function salvar() {
    fila = fila.then(enviar);
    return fila;
  }

  // Envia o formulário como está. Devolve true se salvou (ou se não havia nada para salvar).
  // Formulário publicado é conferido antes; o rascunho vai mesmo incompleto e sem aviso na tela.
  async function enviar() {
    clearTimeout(relogio);
    if (id.value && !alterado.value) return true;
    if (publicado.value) {
      const problema = conferir();
      if (problema) {
        avisar(problema.texto, 'erro');
        aoProblema(problema);
        return false;
      }
    }
    salvando.value = true;
    const enviado = texto();
    try {
      const dados = dadosParaEnvio(formulario.value);
      if (id.value) {
        await alterarFormulario(id.value, dados);
      } else {
        const novo = await criarFormulario(dados);
        id.value = String(novo.id);
        await router.replace(`/formularios/${novo.id}/editar`); // a tela continua a mesma (ver App.vue)
      }
      original.value = enviado;
      falhou.value = false;
      return true;
    } catch (e) {
      if (publicado.value) avisarErro(e);
      else falhou.value = true;
      return false;
    } finally {
      salvando.value = false;
      // Mudou algo enquanto salvava, ou falhou: agenda de novo
      if (!publicado.value && alterado.value) agendar(falhou.value ? NOVA_TENTATIVA : ESPERA);
    }
  }

  function agendar(espera = ESPERA) {
    clearTimeout(relogio);
    relogio = setTimeout(salvar, espera);
  }

  // Salvamento automático do rascunho
  watch(
    formulario,
    () => {
      if (formulario.value && !publicado.value && alterado.value && (id.value || temConteudo())) agendar();
    },
    { deep: true },
  );

  // Publicar = passar a aceitar respostas (ativo) e salvar
  async function publicar() {
    formulario.value.ativo = true;
    const salvou = await salvar();
    if (!salvou) formulario.value.ativo = false;
    else avisar('Formulário publicado');
    return salvou;
  }

  async function publicarAlteracoes() {
    if (await salvar()) avisar('Alterações publicadas');
  }

  // Trocou de formulário sem sair do editor (ex.: "Novo formulário" no topo): carrega o outro
  watch(
    () => props.id,
    (novoId) => {
      if (novoId === id.value) return; // é o endereço do formulário que acabamos de criar
      clearTimeout(relogio);
      id.value = novoId;
      falhou.value = false;
      carregar();
    },
  );

  // ---------- Proteções ----------
  function teclado(e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      salvar();
    }
  }
  function antesDeFechar(e) {
    if (!alterado.value || (!id.value && !temConteudo())) return;
    e.preventDefault();
    e.returnValue = ''; // navegadores mais antigos só mostram o aviso com isto
  }
  function podeSair(destino) {
    if (destino?.params?.id && destino.params.id === id.value) return true;
    if (!alterado.value || salvando.value || (!id.value && !temConteudo())) return true;
    // Rascunho que já existe: em vez de perguntar, salva o que faltava e deixa sair
    if (!publicado.value && id.value && !falhou.value) {
      salvar();
      return true;
    }
    return window.confirm('Há alterações não salvas. Sair mesmo assim?');
  }
  onBeforeRouteLeave(podeSair);
  onBeforeRouteUpdate(podeSair);

  onMounted(() => {
    carregar();
    window.addEventListener('keydown', teclado);
    window.addEventListener('beforeunload', antesDeFechar);
  });
  onBeforeUnmount(() => {
    clearTimeout(relogio);
    window.removeEventListener('keydown', teclado);
    window.removeEventListener('beforeunload', antesDeFechar);
  });

  return { formulario, id, carregando, erroCarga, alterado, publicado, situacao, linkFinalInvalido, publicar, publicarAlteracoes };
}
