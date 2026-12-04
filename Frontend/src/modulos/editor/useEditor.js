// Lógica do editor: carregar, conferir, salvar e publicar o formulário,
// mais as proteções para não perder alterações (Ctrl+S, fechar a aba, sair da página).
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';
import { alterarFormulario, buscarFormulario, criarFormulario } from '@/services/api';
import { avisar, avisarErro } from '@/services/avisos';
import { copiaDoModelo } from '@/services/modelos';
import { dadosParaEnvio, novoFormulario, temaCompleto, temOpcoesEditaveis } from '@/services/tipos';

// props.id vazio = formulário novo. aoProblema recebe { aba, perguntaId } para a tela mostrar onde está o erro.
export function useEditor(props, { aoProblema = () => {} } = {}) {
  const rota = useRoute();
  const router = useRouter();

  const formulario = ref(null);
  const original = ref(''); // como estava no último salvamento, para saber se mudou
  const carregando = ref(true);
  const erroCarga = ref('');
  const salvando = ref(false);

  const alterado = computed(() => formulario.value && JSON.stringify(dadosParaEnvio(formulario.value)) !== original.value);
  const linkFinalInvalido = computed(() => {
    const link = formulario.value?.tema.linkFinal;
    return Boolean(link) && !/^https?:\/\/\S+$/.test(link);
  });

  async function carregar() {
    try {
      const f = props.id ? await buscarFormulario(props.id) : (copiaDoModelo(rota.query.modelo) ?? novoFormulario());
      f.tema = temaCompleto(f.tema); // formulários antigos ganham os campos novos do tema
      formulario.value = f;
      original.value = props.id ? JSON.stringify(dadosParaEnvio(f)) : '';
    } catch (e) {
      erroCarga.value = e.message;
    } finally {
      carregando.value = false;
    }
  }

  // Devolve o primeiro problema encontrado, ou null se está tudo certo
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

  // Devolve true se salvou. Formulário novo: cria e vai para o endereço dele.
  async function salvar({ publicando = false } = {}) {
    if (salvando.value) return false;
    const problema = conferir();
    if (problema) {
      avisar(problema.texto, 'erro');
      aoProblema(problema);
      return false;
    }
    salvando.value = true;
    try {
      for (const p of formulario.value.perguntas) p.opcoes = (p.opcoes ?? []).map((o) => o.trim()).filter(Boolean);
      const dados = dadosParaEnvio(formulario.value);
      if (props.id) {
        await alterarFormulario(props.id, dados);
        original.value = JSON.stringify(dados);
        if (!publicando) avisar('Alterações salvas');
        return true;
      }
      const novo = await criarFormulario(dados);
      original.value = JSON.stringify(dados);
      // ?publicado=1 avisa a tela nova para abrir a janela com o link
      router.replace({ path: `/formularios/${novo.id}/editar`, query: publicando ? { publicado: 1 } : {} });
      if (!publicando) avisar('Formulário criado');
      return true;
    } catch (e) {
      avisarErro(e);
      return false;
    } finally {
      salvando.value = false;
    }
  }

  // Publicar = passar a aceitar respostas (ativo) e salvar
  async function publicar() {
    formulario.value.ativo = true;
    const salvou = await salvar({ publicando: true });
    if (!salvou) formulario.value.ativo = false;
    return salvou;
  }

  // ---------- Proteções ----------
  function teclado(e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      salvar();
    }
  }
  function antesDeFechar(e) {
    if (!alterado.value) return;
    e.preventDefault();
    e.returnValue = ''; // navegadores mais antigos só mostram o aviso com isto
  }
  onBeforeRouteLeave(() => {
    if (alterado.value && !salvando.value) return window.confirm('Há alterações não salvas. Sair mesmo assim?');
    return true;
  });

  onMounted(() => {
    carregar();
    window.addEventListener('keydown', teclado);
    window.addEventListener('beforeunload', antesDeFechar);
  });
  onBeforeUnmount(() => {
    window.removeEventListener('keydown', teclado);
    window.removeEventListener('beforeunload', antesDeFechar);
  });

  return { formulario, carregando, erroCarga, salvando, alterado, linkFinalInvalido, salvar, publicar };
}
