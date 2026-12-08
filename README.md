Link do trello: https://trello.com/b/zDD2tLqQ/grupo-2

## Endpoints da API

API em `http://localhost:8080` · Swagger em `http://localhost:8080/api/docs` · exemplos em `Backend/Api.http`

Acesso: **Público** = sem login · **Login** = precisa do token (`Authorization: Bearer ...`) · **Admin** = só administrador.
Nas rotas de pesquisa com **Login**, o usuário normal só mexe nas próprias pesquisas; o admin, em todas.

### Login
| Método | Rota | Acesso | O que faz |
|---|---|---|---|
| POST | `/api/auth/cadastro` | Público | Cria conta e já entra (a primeira conta vira admin) |
| POST | `/api/auth/login` | Público | Entra com e-mail e senha e recebe o token |
| GET | `/api/auth/eu` | Login | Dados de quem está logado |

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
