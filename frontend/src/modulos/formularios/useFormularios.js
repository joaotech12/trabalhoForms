// Lógica da página inicial: carregar, buscar, duplicar e excluir formulários.
// A tela (InicioView.vue) só chama estas funções e mostra o resultado.
import { computed, ref } from 'vue';
import { duplicarFormulario, excluirFormulario, linkPublico, listarFormularios } from '@/services/api';
import { avisar, avisarErro } from '@/services/avisos';

// Busca sem acento e sem maiúsculas: "satisfacao" encontra "Satisfação"
const normalizar = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function useFormularios() {
  const formularios = ref([]);
  const carregando = ref(true);
  const erro = ref('');
  const busca = ref('');

  // Editado mais recente primeiro, filtrado pela busca
  const visiveis = computed(() => {
    const termo = normalizar(busca.value.trim());
    return formularios.value
      .filter((f) => normalizar(f.titulo).includes(termo))
      .sort((a, b) => new Date(b.atualizadoEm) - new Date(a.atualizadoEm));
  });

  async function carregar() {
    carregando.value = true;
    try {
      formularios.value = await listarFormularios();
      erro.value = '';
    } catch (e) {
      erro.value = e.message;
    } finally {
      carregando.value = false;
    }
  }

  async function copiarLink(formulario) {
    const link = linkPublico(formulario.id);
    try {
      await navigator.clipboard.writeText(link);
      avisar('Link copiado');
    } catch {
      window.prompt('Copie o link:', link); // navegador sem permissão para a área de transferência
    }
  }

  async function duplicar(formulario) {
    try {
      const copia = await duplicarFormulario(formulario.id);
      formularios.value.push({ ...copia, totalRespostas: 0 });
      avisar('Formulário duplicado');
    } catch (e) {
      avisarErro(e);
    }
  }

  async function excluir(formulario) {
    const certeza = window.confirm(
      `Excluir "${formulario.titulo || 'Formulário sem título'}"?\nAs respostas dele também serão apagadas. Isso não pode ser desfeito.`,
    );
    if (!certeza) return;
    try {
      await excluirFormulario(formulario.id);
      formularios.value = formularios.value.filter((f) => f.id !== formulario.id);
      avisar('Formulário excluído');
    } catch (e) {
      avisarErro(e);
    }
  }

  return { formularios, visiveis, carregando, erro, busca, carregar, copiarLink, duplicar, excluir };
}
