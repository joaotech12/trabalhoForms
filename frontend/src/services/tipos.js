// Catálogo dos tipos de pergunta (a mesma lista existe na API, em formulario.dto.ts)
export const TIPOS_PERGUNTA = [
  { valor: 'texto', rotulo: 'Texto curto', icone: 'Aa', grupo: 'Texto' },
  { valor: 'paragrafo', rotulo: 'Parágrafo', icone: '¶', grupo: 'Texto' },
  { valor: 'email', rotulo: 'E-mail', icone: '@', grupo: 'Texto' },
  { valor: 'numero', rotulo: 'Número', icone: '#', grupo: 'Texto' },
  { valor: 'data', rotulo: 'Data', icone: '📅', grupo: 'Texto' },
  { valor: 'unica', rotulo: 'Escolha única', icone: '◉', grupo: 'Escolha', temOpcoes: true },
  { valor: 'multipla', rotulo: 'Múltipla escolha', icone: '☑', grupo: 'Escolha', temOpcoes: true },
  { valor: 'lista', rotulo: 'Lista suspensa', icone: '▾', grupo: 'Escolha', temOpcoes: true },
  { valor: 'simnao', rotulo: 'Sim ou não', icone: '⇄', grupo: 'Escolha' },
  { valor: 'nps', rotulo: 'NPS (0 a 10)', icone: '⓾', grupo: 'Métricas' },
  { valor: 'csat', rotulo: 'Satisfação (1 a 5)', icone: '★', grupo: 'Métricas' },
];

export function infoDoTipo(tipo) {
  return TIPOS_PERGUNTA.find((t) => t.valor === tipo) ?? TIPOS_PERGUNTA[0];
}

export const temOpcoesEditaveis = (tipo) => Boolean(infoDoTipo(tipo).temOpcoes);

// Tipos que podem ser usados para cruzar dados ou separar abas do Excel
export const TIPOS_DE_GRUPO = ['unica', 'lista', 'simnao', 'multipla'];
export const TIPOS_DE_METRICA = ['nps', 'csat', 'numero'];

// id curto e único, ex.: "p_k3j9x2"
export function gerarId() {
  return 'p_' + Math.random().toString(36).slice(2, 8);
}

const TITULOS_PADRAO = {
  nps: 'De 0 a 10, quanto você nos recomendaria a um amigo?',
  csat: 'Qual é o seu nível de satisfação?',
  simnao: 'Você voltaria a comprar conosco?',
  email: 'Qual é o seu e-mail?',
};

export function novaPergunta(tipo = 'texto') {
  return {
    id: gerarId(),
    tipo,
    titulo: TITULOS_PADRAO[tipo] ?? '',
    descricao: '',
    obrigatoria: false,
    opcoes: temOpcoesEditaveis(tipo) ? ['Opção 1', 'Opção 2'] : [],
    condicoes: [],
    logica: 'todas',
  };
}

export const TEMA_PADRAO = {
  logo: '',
  corPrimaria: '#d9472b',
  corFundo: '#fbf9f4',
  corTexto: '#1f1b16',
  fonte: 'DM Sans',
  cantos: 10,
  // Personalização avançada (a mesma lista de campos está no TemaDto da API)
  logoPosicao: 'esquerda',
  logoTamanho: 'm',
  capa: '',
  capaAltura: 'media',
  corCampo: '#ffffff',
  fundoTipo: 'cor',
  corFundo2: '#f3e1d6',
  fundoImagem: '',
  fundoEscurecer: 30,
  fonteTitulo: 'Fraunces',
  tamanhoFonte: 'm',
  largura: 'normal',
  alinhamento: 'esquerda',
  estiloCampo: 'caixa',
  estiloBotao: 'cheio',
  textoBotao: '',
  textoComecar: '',
  mostrarProgresso: true,
  mostrarNumeros: true,
  mostrarMarca: true,
  linkFinal: '',
  textoLinkFinal: '',
  redirecionar: false,
};

// Pesquisas antigas não têm os campos novos: completa com o padrão
export function temaCompleto(tema) {
  return { ...TEMA_PADRAO, ...(tema ?? {}) };
}

export function novoFormulario() {
  return {
    titulo: '', // "Formulário sem título" aparece só como texto de exemplo
    descricao: '',
    perguntas: [novaPergunta('texto')],
    tema: { ...TEMA_PADRAO },
    modo: 'conversacional',
    perguntaRamificacao: null,
    mensagemFinal: 'Obrigado! Sua resposta foi registrada.',
    ativo: false, // só passa a aceitar respostas ao clicar em Publicar
  };
}

// Só os campos que a API aceita (o DTO), sem id, datas e totais
export function dadosParaEnvio(f) {
  return {
    titulo: f.titulo,
    descricao: f.descricao ?? '',
    perguntas: f.perguntas,
    tema: f.tema,
    modo: f.modo,
    perguntaRamificacao: f.perguntaRamificacao || null,
    mensagemFinal: f.mensagemFinal ?? '',
    ativo: f.ativo ?? true,
  };
}

// Cores sugeridas para as pastas
export const CORES_PASTA = ['#6d28d9', '#2563eb', '#0891b2', '#059669', '#65a30d', '#d97706', '#dc2626', '#db2777', '#475569'];

// Mesma regra da API: etiqueta sem espaços sobrando, em minúsculas, até 30 letras
export function limparEtiqueta(texto) {
  return String(texto ?? '').trim().replace(/\s+/g, ' ').toLowerCase().slice(0, 30);
}
