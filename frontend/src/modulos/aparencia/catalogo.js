// O que a aba Aparência oferece pronto: fontes, cores sugeridas e temas completos.

// Lista curta: cada fonte tem uma "personalidade" diferente
export const FONTES = [
  { nome: 'DM Sans', jeito: 'Limpa' },
  { nome: 'Outfit', jeito: 'Moderna' },
  { nome: 'Nunito', jeito: 'Redondinha' },
  { nome: 'Space Grotesk', jeito: 'Técnica' },
  { nome: 'Lora', jeito: 'Clássica' },
  { nome: 'Fraunces', jeito: 'Elegante' },
  { nome: 'Playfair Display', jeito: 'Revista' },
  { nome: 'Caveat', jeito: 'À mão' },
];

export const CORES_SUGERIDAS = ['#d9472b', '#c2417a', '#7a4fd6', '#2b59c3', '#0d6e8a', '#2f7d4f', '#b7791f', '#1f1b16'];

// Temas completos: mudam cores, fontes, fundo e estilo dos campos de uma vez.
// Logo, capa e textos dos botões continuam como estão.
export const TEMAS_PRONTOS = [
  {
    nome: 'Papel',
    tema: { corPrimaria: '#d9472b', corFundo: '#fbf9f4', corTexto: '#1f1b16', corCampo: '#ffffff', fonte: 'DM Sans', fonteTitulo: 'Fraunces', cantos: 10, fundoTipo: 'cor', estiloCampo: 'caixa', estiloBotao: 'cheio' },
  },
  {
    nome: 'Tinta',
    tema: { corPrimaria: '#1f1b16', corFundo: '#ffffff', corTexto: '#1f1b16', corCampo: '#ffffff', fonte: 'Space Grotesk', fonteTitulo: '', cantos: 4, fundoTipo: 'cor', estiloCampo: 'linha', estiloBotao: 'cheio' },
  },
  {
    nome: 'Noite',
    tema: { corPrimaria: '#f2b84b', corFundo: '#14161f', corFundo2: '#232742', corTexto: '#f4f1ea', corCampo: '#1d2030', fonte: 'Outfit', fonteTitulo: '', cantos: 14, fundoTipo: 'gradiente', estiloCampo: 'caixa', estiloBotao: 'cheio' },
  },
  {
    nome: 'Oceano',
    tema: { corPrimaria: '#0d6e8a', corFundo: '#eef6f7', corFundo2: '#f7f4ec', corTexto: '#0f2e38', corCampo: '#ffffff', fonte: 'Nunito', fonteTitulo: '', cantos: 16, fundoTipo: 'gradiente', estiloCampo: 'caixa', estiloBotao: 'cheio' },
  },
  {
    nome: 'Pomar',
    tema: { corPrimaria: '#2f7d4f', corFundo: '#f4f6ec', corTexto: '#1b2a1f', corCampo: '#ffffff', fonte: 'Lora', fonteTitulo: '', cantos: 10, fundoTipo: 'cor', estiloCampo: 'caixa', estiloBotao: 'cheio' },
  },
  {
    nome: 'Editorial',
    tema: { corPrimaria: '#9a3412', corFundo: '#f8f3ea', corTexto: '#2a211b', corCampo: '#f8f3ea', fonte: 'Lora', fonteTitulo: 'Playfair Display', cantos: 2, fundoTipo: 'cor', estiloCampo: 'linha', estiloBotao: 'contorno' },
  },
  {
    nome: 'Doce',
    tema: { corPrimaria: '#c2417a', corFundo: '#fdf1f4', corFundo2: '#f3ecfb', corTexto: '#3d1426', corCampo: '#ffffff', fonte: 'Nunito', fonteTitulo: '', cantos: 24, fundoTipo: 'gradiente', estiloCampo: 'caixa', estiloBotao: 'cheio' },
  },
  {
    nome: 'Caderno',
    tema: { corPrimaria: '#2b59c3', corFundo: '#fffdf6', corTexto: '#1c2333', corCampo: '#fffdf6', fonte: 'DM Sans', fonteTitulo: 'Caveat', cantos: 8, fundoTipo: 'cor', estiloCampo: 'linha', estiloBotao: 'cheio' },
  },
];
