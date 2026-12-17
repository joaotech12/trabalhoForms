# CLAUDE.md

Instruções para agentes de IA (assistentes de código) que trabalham neste repositório.
O conteúdo é o mesmo do `AGENTS.md`: ao mudar um, mude o outro também.

# Formulado (Projeto Final Senac)

Criador de formulários próprio: editor no estilo do Tally, quem responde vê no estilo do Typeform
(uma pergunta por vez, pensado primeiro para o celular). O projeto está sendo refeito aos poucos:
o código novo segue a estrutura de "Frontend em módulos" abaixo; o antigo vai migrando para ela.

```
Navegador (Vue 3)  →  API NestJS (Node)  →  MySQL no alwaysdata
localhost:3000        localhost:8080         (online, fora do Docker)
```

## Stack
- backend/: API NestJS 11 (TypeScript) + TypeORM + mysql2
- frontend/: Vue 3 + Vite, JavaScript (sem TypeScript), Vue Router, <script setup>
- Banco: MySQL online no alwaysdata. Não criar container nem banco local.

## Tudo roda no Docker
- Não há Node.js instalado: não use npm install, npm create nem nest new/generate.
  Escreva os arquivos diretamente; os pacotes são baixados no build do Docker.
  Para adicionar um pacote, edite `backend/package.json` ou `frontend/package.json` à mão.
- Subir tudo: `docker compose up --build` (site em http://localhost:3000, API em http://localhost:8080)
- Conferir se compila: `docker compose build api` e `docker compose build web`
- Desligar: `docker compose down`
- Não há testes automatizados nem lint. As rotas da API são testadas à mão com
  `backend/Api.http` (extensão REST Client do VS Code) ou pelo Swagger em
  http://localhost:8080/api/docs (configurado em `backend/src/main.ts`).
- Sem `node_modules` local, o VS Code acusa "Não é possível localizar o módulo ..." nos `.ts`/`.vue`.
  Não é erro de verdade: quem vale é o `docker compose build`.
- Sem `.env` a API não sobe. Para ver só o site: `docker build -t projeto-final-web frontend` e
  `docker run -d --rm -p 3000:80 --name formulado-web projeto-final-web`.

## Arquitetura (o que não é óbvio)
- **Backend em módulos do Nest**: cada entidade tem uma pasta em `backend/src/` com
  `*.entity.ts` (tabela), `*.dto.ts` (dados enviados pelo cliente), `*.service.ts` (acesso ao banco via `Repository` do TypeORM),
  `*.controller.ts` (rotas) e `*.module.ts`. O módulo é importado em `src/app.module.ts`.
- **TypeORM com `synchronize: false`**: as tabelas já existem no alwaysdata e o TypeORM
  nunca as altera. Tabela nova = criar à mão no phpMyAdmin (e registrar em `banco/schema.sql`).
  Colunas DECIMAL chegam como texto do mysql2; use um `transformer` para virar número.
- **Banco**: chega pelas variáveis `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
  (do `.env`, via `env_file` do compose), lidas em `src/app.module.ts`. Sem elas a API não
  sobe. O formato está em `.env.example`. Ao subir, `main.ts` avisa no log se faltar tabela.
- **Datas em UTC**: a conexão usa `timezone: 'Z'` e as datas (`criadoEm`, `atualizadoEm`) são
  preenchidas no service com `new Date()`, não pelo banco.
- **JSON no MySQL**: perguntas, tema e respostas ficam em `LONGTEXT` com o tipo `simple-json`.
  A validação do JSON é feita pelos DTOs aninhados (`PerguntaDto`, `CondicaoDto`, `TemaDto`).
- **Regras de ramificação duplicadas de propósito**: `frontend/src/services/regras.js` e
  `backend/src/formularios/regras.ts` têm a mesma lógica (o site mostra/esconde, a API confere).
  Mudou uma? Mude a outra. O mesmo vale para a lista de tipos (`tipos.js` e `formulario.dto.ts`).
- **URL da API no frontend é fixada no build**: `VITE_API_URL` é um build arg do Docker
  (definido em `compose.yaml`) e vira constante no JS. É `localhost:8080` porque quem chama
  a API é o navegador, não o container. Mudou o valor? Precisa rebuildar a imagem `web`.
- **Frontend em produção**: o build do Vite é servido por nginx; `frontend/nginx.conf` manda
  qualquer rota para `index.html` (necessário para o Vue Router com `createWebHistory`).
- `src/services/api.js` tem a função base `pedir()` (lança erro se a resposta não for ok e
  retorna `null` em 204). Novas chamadas devem usá-la. Alias `@` = `frontend/src`.
- `components/FormularioPublico.vue` é usado no link público e na prévia do editor (prop `previa`).
- **Tema (personalização)**: os campos ficam em três lugares que devem andar juntos:
  `TemaDto` (API, todos os novos opcionais), `TEMA_PADRAO` em `tipos.js` e `variaveisDoTema()` em `tema.js`,
  que transforma o tema em variáveis CSS `--f-*` usadas por `FormularioPublico.vue` e `CampoPergunta.vue`.
  `temaCompleto()` completa pesquisas antigas com o padrão. Imagens e links passam por `imagemSegura()`
  (só `data:image` ou `http(s)`), e o DTO confere a mesma regra.
- **Saindo do projeto**: Produtos, pastas, etiquetas, favoritos, arquivar e segmentos. O frontend novo
  não usa mais; o backend (`produtos/`, `pastas/`, colunas e rota `POST /api/formularios/lote`) e
  `ProdutosView.vue` saem na etapa de limpeza. Não criar nada novo que dependa deles.
- **Publicação**: formulário novo nasce com `ativo: false` e só aceita respostas após "Publicar".
  Na lista: Aberto (`ativo`), Encerrado (fechado com respostas) ou Não publicado (fechado sem respostas).
  É provisório: um estado "rascunho" de verdade entra quando houver banco novo.
- **Funil de abandono**: `ResponderView.vue` gera um UUID por visita (guardado no `sessionStorage`), chama
  `POST /progresso` ao abrir e, 1 s depois de cada mudança, com os ids das perguntas respondidas. A resposta
  final manda o mesmo `sessao`, e a API marca a visita como concluída (`sessoes.service.ts`). Falhas no
  funil são ignoradas de propósito: nunca podem atrapalhar quem está respondendo.
- **Perfis de acesso** (`backend/src/usuarios/`): `AcessoGuard` em `acesso.ts` é global (APP_GUARD) e exige
  o token JWT (`Authorization: Bearer`, segredo `JWT_SEGREDO` no `.env`) em toda rota. Rota pública leva `@Publico()`
  (login, cadastro e as do link público); rota só de admin leva `@SoAdmin()`; `@UsuarioLogado()` entrega quem pediu.
  Perfis: `admin` vê todas as pesquisas e gerencia usuários; `usuario` só vê as dele (`formularios.usuario_id`).
  Nas telas internas use `buscarDoUsuario()` (outro dono = 404); `buscar()` sem conferir é só para o link público.
  A primeira conta cadastrada vira admin. No site, `services/sessao.js` guarda token e usuário e `pedir()` manda o token.
- **Cálculos do dashboard** ficam todos em `services/estatisticas.js` (funções puras, sem chamadas HTTP):
  `aplicarFiltros`, `naJanela`, `calcularFunil`, `mapaDeCalor`, `evolucaoSemanal`, `variacao`, `gerarInsights`.
- O painel da aba Aparência é `components/PersonalizacaoTema.vue`; imagens usam `SeletorImagem.vue`,
  que reduz o arquivo no navegador (`services/imagens.js`) antes de virar base64.

## Frontend em módulos (estrutura nova)
```
frontend/src/
  comum/components/   peças usadas no sistema todo (Botao.vue, Janela.vue = <dialog> padrão)
  comum/estilos/      variaveis.css: cores, fontes, espaços (tokens --cor-*, --espaco-*, --canto)
  modulos/<area>/     uma pasta por área: <Area>View.vue (tela) + use<Area>.js (lógica) + components/
  services/           lógica sem tela (api, regras, tipos, tema, estatísticas)
  components/, views/, style.css   ANTIGOS: migram para modulos/ conforme cada tela é refeita
```
- Áreas prontas: `modulos/formularios/` (página inicial), `modulos/editor/` (barra, abas, prévia, publicar) e
  `modulos/conta/` (Minha conta: nome e senha, rota `PUT /api/auth/eu`).
- A tela só mostra e reage; carregar/salvar fica no `use*.js`. Arquivos pequenos, uma função cada.
- HTML semântico (`main`, `nav`, `section`, `dialog`, `ul/li`, `aria-*`), `<style scoped>` com nomes
  no estilo BEM (`item__status--aberto`), cores e espaços sempre por variáveis. Ícones: `lucide-vue-next`.
- Componentes novos não usam as classes antigas do `style.css` (`.cartao`, `.botao`, `--primaria`...).
- **Identidade visual "papel e tinta"**: fundo papel `#fbf9f4`, tinta `#1f1b16`, destaque da caneta
  vermelha `--cor-caneta`; títulos em Fraunces (classe `.titulo-formulado`), texto em DM Sans.
  Tom de voz simpático e direto ("O que vamos perguntar hoje?"). Evitar visual genérico (cinza, botões pretos).
- Cada formulário mostra a própria cor (`tema.corPrimaria`), com contraste por `corEscura()` de `tema.js`.

## Adicionar uma nova entidade (caminho completo)
1. Pasta `backend/src/<entidade>/` com entity, DTO, service, controller (`@Controller('api/...')`)
   e module; importar o module em `backend/src/app.module.ts`. Para o Swagger: `@ApiProperty`
   nos campos da entity e do DTO, `@ApiTags`/`@ApiOperation`/`@Api...Response` no controller
   (modelo: `src/formularios/`). O corpo das rotas usa o DTO, nunca `Partial<Entidade>`.
2. Exemplos das rotas em `backend/Api.http`
3. Funções em `frontend/src/services/api.js`
4. Tela em `frontend/src/modulos/<area>/` + rota em `frontend/src/router/index.js`
5. Atualizar a tabela de rotas no `README.md`

## Regras
- Os dados do banco ficam só no .env da raiz. Nunca escrever senha no código.
- Não abrir nem mostrar o conteúdo do .env.
- SQL sempre com parâmetros (métodos do Repository ou `?` em query manual), nunca juntando texto.
- Rotas da API começam com /api/. CORS liberado só para http://localhost:3000.
- Toda chamada HTTP do frontend fica em src/services/api.js.
- Nomes de variáveis, funções e comentários em português, seguindo o código existente.

## Como me ajudar
- Sou estudante: explique cada mudança em português, de forma simples.
- Trabalhe em etapas pequenas e diga como eu testo cada uma.
- Uma branch por etapa; eu mesmo faço commit e push. Sugira a mensagem no padrão Conventional
  Commits (`feat:`, `fix:`, `chore:`...) com título curto e corpo explicando o porquê.
