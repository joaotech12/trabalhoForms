// Lógica da aba Aparência: aplicar um tema pronto e trocar a cor principal.
// Tudo altera direto o objeto "tema" do formulário, e a prévia atualiza na hora.
import { corEscura, tonsDaCor } from '@/services/tema';

// Campos visuais que um tema pronto troca (logo, capa e textos dos botões ficam)
const CAMPOS_DO_TEMA = ['corPrimaria', 'corFundo', 'corFundo2', 'corTexto', 'corCampo', 'fonte', 'cantos', 'fundoTipo', 'estiloCampo', 'estiloBotao'];

// obterTema: função que devolve o tema atual do formulário
export function useAparencia(obterTema) {
  function aplicarTema(modelo) {
    const tema = obterTema();
    for (const campo of CAMPOS_DO_TEMA) tema[campo] = modelo[campo] ?? tema[campo];
    tema.fonteTitulo = modelo.fonteTitulo ?? '';
  }

  // A cor principal decide os tons do resto; o modo claro/escuro atual é mantido
  function trocarCorPrincipal(cor) {
    const tema = obterTema();
    Object.assign(tema, tonsDaCor(cor, corEscura(tema.corFundo)));
  }

  // Um tema pronto está em uso se as cores e a fonte batem
  function emUso(modelo) {
    const tema = obterTema();
    return ['corPrimaria', 'corFundo', 'fonte'].every((campo) => tema[campo] === modelo[campo]);
  }

  return { aplicarTema, trocarCorPrincipal, emUso };
}
