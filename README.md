Link do trello: https://trello.com/b/zDD2tLqQ/grupo-2

## Como rodar

```
Navegador (Vue 3)  →  API NestJS  →  MySQL no alwaysdata
localhost:3000        localhost:8080   (online, fora do Docker)
```

### 1. O que precisa ter instalado
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) aberto e rodando.
- Não precisa de Node.js: tudo é baixado e compilado dentro do Docker.

### 2. Criar o arquivo `.env`
Na raiz do projeto, copie o `.env.example` para um arquivo chamado `.env` e preencha:

| Variável | O que colocar |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Dados do MySQL do alwaysdata (peça ao grupo ou crie a sua conta) |
| `JWT_SEGREDO` | Um texto longo e aleatório (ex.: 40 letras e números) |

O `.env` tem senha, por isso **não vai para o GitHub** (está no `.gitignore`). Sem ele a aplicação não sobe.

### 3. Criar as tabelas (só na primeira vez)
- **Banco novo:** no phpMyAdmin do alwaysdata, aba "SQL", rode `banco/schema.sql`.
- **Banco que já existia antes do login:** rode só `banco/perfis-de-acesso.sql`.

### 4. Subir
```
docker compose up --build
```
- Site: http://localhost:3000
- API: http://localhost:8080 · Swagger: http://localhost:8080/api/docs

A **primeira conta** criada pelo site vira administradora.

### 5. Desligar
```
docker compose down
```

### Problemas comuns
| Mensagem | Solução |
|---|---|
| `env file ... .env not found` | Falta o `.env` (passo 2) |
| `Faltam variáveis no .env: ...` | Preencha as variáveis citadas |
| `ATENÇÃO: faltam as tabelas ...` | Rode o SQL do passo 3 |
| `port is already allocated` | Outro programa usa a porta 3000 ou 8080: feche-o |
| Site abre, mas diz que não fala com a API | Veja o log da API: `docker compose logs api` |

## Endpoints da API

API em `http://localhost:8080` · Swagger em `http://localhost:8080/api/docs` · exemplos em `backend/Api.http`

Acesso: **Público** = sem login · **Login** = precisa do token (`Authorization: Bearer ...`) · **Admin** = só administrador.
Nas rotas de pesquisa com **Login**, o usuário normal só mexe nas próprias pesquisas; o admin, em todas.

### Login
| Método | Rota | Acesso | O que faz |
|---|---|---|---|
| POST | `/api/auth/cadastro` | Público | Cria conta e já entra (a primeira conta vira admin) |
| POST | `/api/auth/login` | Público | Entra com e-mail e senha e recebe o token |
| GET | `/api/auth/eu` | Login | Dados de quem está logado |
| PUT | `/api/auth/eu` | Login | Minha conta: muda o próprio nome e/ou a senha (pede a senha atual) |

### Usuários
| Método | Rota | Acesso | O que faz |
|---|---|---|---|
| GET | `/api/usuarios` | Admin | Lista os usuários |
| POST | `/api/usuarios` | Admin | Cadastra um usuário (perfil admin ou usuario) |
| PUT | `/api/usuarios/:id` | Admin | Altera nome, perfil ou senha |
| DELETE | `/api/usuarios/:id` | Admin | Exclui um usuário |

### Pesquisas
| Método | Rota | Acesso | O que faz |
|---|---|---|---|
| GET | `/api/formularios` | Login | Lista as pesquisas |
| GET | `/api/formularios/:id` | Público | Busca uma pesquisa (usada pelo link de resposta) |
| GET | `/api/formularios/:id/detalhes` | Login | Busca uma pesquisa para o editor e o dashboard |
| POST | `/api/formularios` | Login | Cria uma pesquisa |
| PUT | `/api/formularios/:id` | Login | Altera uma pesquisa |
| DELETE | `/api/formularios/:id` | Login | Exclui a pesquisa e as respostas |
| POST | `/api/formularios/:id/duplicar` | Login | Duplica uma pesquisa |
| POST | `/api/formularios/lote` | Login | Ação em várias pesquisas (mover, etiquetar, arquivar, favoritar, encerrar, excluir) |
| GET | `/api/formularios/:id/exportar` | Login | Baixa o Excel |

### Respostas e funil
| Método | Rota | Acesso | O que faz |
|---|---|---|---|
| POST | `/api/formularios/:id/respostas` | Público | Envia uma resposta |
| GET | `/api/formularios/:id/respostas` | Login | Lista as respostas |
| DELETE | `/api/respostas/:id` | Login | Exclui uma resposta |
| POST | `/api/formularios/:id/visualizacoes` | Público | Conta uma visualização do link |
| POST | `/api/formularios/:id/progresso` | Público | Registra até onde a visita chegou |
| GET | `/api/formularios/:id/sessoes` | Login | Lista as visitas (funil de abandono) |
| PUT | `/api/formularios/:id/segmentos` | Login | Salva os segmentos do dashboard |

### Pastas, temas e produtos (compartilhados entre todos os usuários)
| Método | Rota | Acesso | O que faz |
|---|---|---|---|
| GET | `/api/pastas` | Login | Lista as pastas |
| POST | `/api/pastas` | Login | Cria uma pasta |
| PUT | `/api/pastas/:id` | Login | Renomeia ou muda a cor |
| DELETE | `/api/pastas/:id` | Login | Exclui a pasta (as pesquisas ficam sem pasta) |
| GET | `/api/temas` | Login | Lista os temas salvos |
| POST | `/api/temas` | Login | Salva um tema |
| DELETE | `/api/temas/:id` | Login | Exclui um tema |
| GET | `/api/produtos` | Login | Lista os produtos |
| GET | `/api/produtos/:id` | Login | Busca um produto |
| POST | `/api/produtos` | Login | Cadastra um produto |
| PUT | `/api/produtos/:id` | Login | Altera um produto |
| DELETE | `/api/produtos/:id` | Login | Exclui um produto |
