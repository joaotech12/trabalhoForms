// Identidade visual de cada formulário: fontes do Google Fonts, cores e variáveis CSS do tema

// Estas já vêm no index.html
const carregadas = new Set(['Inter', 'DM Sans', 'Fraunces']);

// Coloca o <link> do Google Fonts na página só quando a fonte é usada
export function carregarFonte(nome) {
  if (!nome || carregadas.has(nome)) return;
  carregadas.add(nome);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(nome).replace(/%20/g, '+')}:wght@400;500;600;700&display=swap`;
  document.head.appendChild(link);
}

// Clareia/escurece uma cor #rrggbb misturando com branco (fator > 0) ou preto (fator < 0)
export function misturar(hex, fator) {
  const n = parseInt(hex.slice(1), 16);
  const canais = [n >> 16, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(fator >= 0 ? c + (255 - c) * fator : c * (1 + fator)),
  );
  return '#' + canais.map((c) => c.toString(16).padStart(2, '0')).join('');
}

// true se a cor for escura (para decidir se o texto em cima dela é branco ou preto)
export function corEscura(hex) {
  const n = parseInt((hex || '#ffffff').slice(1), 16);
  const luz = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return luz < 150;
}

// A partir da cor principal, calcula fundo, texto e campos que combinam com ela.
// "escuro" mantém o formulário no modo noite (fundo escuro, texto claro).
export function tonsDaCor(primaria, escuro = false) {
  if (escuro) {
    const fundo = misturar(primaria, -0.88);
    return { corPrimaria: primaria, corFundo: fundo, corFundo2: misturar(primaria, -0.7), corTexto: '#f6f3ec', corCampo: misturar(fundo, 0.08) };
  }
  return { corPrimaria: primaria, corFundo: misturar(primaria, 0.95), corFundo2: misturar(primaria, 0.82), corTexto: misturar(primaria, -0.82), corCampo: '#ffffff' };
}

// Aceita só imagem enviada (data:image) ou endereço http(s), sem aspas/parênteses (protege o CSS)
export function imagemSegura(endereco) {
  if (!endereco) return '';
  return /^data:image\/[a-z]+;base64,[A-Za-z0-9+/=]+$|^https?:\/\/[^\s"'()]+$/.test(endereco) ? endereco : '';
}

// Fundo da página: cor lisa, degradê ou imagem (com película escura opcional)
export function fundoDoTema(t) {
  const imagem = imagemSegura(t.fundoImagem);
  if (t.fundoTipo === 'imagem' && imagem) {
    const p = (t.fundoEscurecer ?? 0) / 100;
    return `linear-gradient(rgba(0,0,0,${p}), rgba(0,0,0,${p})), url("${imagem}") center / cover no-repeat, ${t.corFundo}`;
  }
  if (t.fundoTipo === 'gradiente') return `linear-gradient(135deg, ${t.corFundo}, ${t.corFundo2 || t.corFundo})`;
  return t.corFundo;
}

const LARGURAS = { estreita: '560px', normal: '720px', larga: '920px' };
const ESCALAS = { p: 0.92, m: 1, g: 1.1 };
const LOGOS = { p: '36px', m: '56px', g: '84px' };
const CAPAS = { baixa: '140px', media: '220px', alta: '320px' };

// Variáveis CSS usadas pelo formulário público e pela prévia do editor
export function variaveisDoTema(tema) {
  const t = tema ?? {};
  const primaria = t.corPrimaria || '#d9472b';
  const fundo = t.corFundo || '#ffffff';
  const texto = t.corTexto || '#1f1b16';
  const fundoEscuro = corEscura(fundo);
  const campo = t.corCampo || (fundoEscuro ? misturar(fundo, 0.08) : '#ffffff');
  const linha = t.estiloCampo === 'linha';
  const contorno = t.estiloBotao === 'contorno';
  const sobrePrimaria = corEscura(primaria) ? '#ffffff' : '#111827';
  // Se o campo tiver "claridade" diferente do fundo, o texto do campo precisa de outra cor
  const textoCampo = corEscura(campo) === corEscura(fundo) ? texto : corEscura(campo) ? '#f9fafb' : '#111827';

  return {
    '--f-primaria': primaria,
    '--f-sobre-primaria': sobrePrimaria,
    '--f-fundo': fundo,
    '--f-fundo-pagina': fundoDoTema({ ...t, corFundo: fundo }),
    '--f-cartao': fundoEscuro ? misturar(fundo, 0.06) : '#ffffff',
    '--f-texto': texto,
    '--f-suave': primaria + '1f',
    '--f-borda': fundoEscuro ? '#ffffff26' : '#0000001a',
    '--f-fonte': `'${t.fonte || 'DM Sans'}', system-ui, sans-serif`,
    '--f-fonte-titulo': `'${t.fonteTitulo || t.fonte || 'DM Sans'}', system-ui, sans-serif`,
    '--f-cantos': `${t.cantos ?? 12}px`,
    '--f-escala': ESCALAS[t.tamanhoFonte] ?? 1,
    '--f-largura': LARGURAS[t.largura] ?? LARGURAS.normal,
    '--f-alinhamento': t.alinhamento === 'centro' ? 'center' : 'left',
    '--f-logo-altura': LOGOS[t.logoTamanho] ?? LOGOS.m,
    '--f-capa-altura': CAPAS[t.capaAltura] ?? CAPAS.media,
    // Campos: "caixa" (borda inteira) ou "linha" (só a linha de baixo, fundo transparente)
    '--f-campo-fundo': linha ? 'transparent' : campo,
    '--f-campo-texto': linha ? texto : textoCampo,
    '--f-campo-bordas': linha ? '0 0 2px 0' : '1.5px',
    '--f-campo-raio': linha ? '0' : `${t.cantos ?? 12}px`,
    '--f-campo-recuo': linha ? '10px 2px' : '12px 14px',
    // Opções (botões de escolha, notas, rostinhos) usam sempre a cor dos campos
    '--f-opcao-fundo': campo,
    '--f-opcao-texto': textoCampo,
    // Botão: cheio (cor principal) ou contorno (só a borda)
    '--f-botao-fundo': contorno ? 'transparent' : primaria,
    '--f-botao-texto': contorno ? primaria : sobrePrimaria,
    '--f-botao-borda': primaria,
  };
}
