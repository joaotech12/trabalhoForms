import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put, Res } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';
import { Publico, UsuarioLogado } from '../usuarios/acesso';
import { Usuario } from '../usuarios/usuario.entity';
import { ExportacaoService } from './exportacao.service';
import { ProgressoDto, SegmentosDto } from './analise.dto';
import { FormularioDto, LoteDto } from './formulario.dto';
import { Sessao } from './sessao.entity';
import { SessoesService } from './sessoes.service';
import { Formulario } from './formulario.entity';
import { FormulariosService } from './formularios.service';
import { RespostaDto } from './resposta.dto';
import { Resposta } from './resposta.entity';
import { RespostasService } from './respostas.service';

// Rotas com @Publico() são usadas pelo link público (quem responde não tem login).
// As outras exigem login, e o usuário normal só mexe nas próprias pesquisas.
@ApiTags('Pesquisas')
@ApiBearerAuth()
@Controller('api/formularios')
export class FormulariosController {
  constructor(
    private readonly formularios: FormulariosService,
    private readonly respostas: RespostasService,
    private readonly exportacao: ExportacaoService,
    private readonly sessoes: SessoesService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Lista as pesquisas (admin: todas; usuário: só as dele)' })
  @ApiOkResponse({ type: [Formulario] })
  listar(@UsuarioLogado() usuario: Usuario) {
    return this.formularios.listar(usuario);
  }

  @Publico()
  @Get(':id')
  @ApiOperation({ summary: 'Busca uma pesquisa (perguntas e tema). Pública: o link de resposta usa' })
  @ApiOkResponse({ type: Formulario })
  @ApiNotFoundResponse({ description: 'Pesquisa não encontrada' })
  buscar(@Param('id', ParseIntPipe) id: number) {
    return this.formularios.buscar(id);
  }

  @Get(':id/detalhes')
  @ApiOperation({ summary: 'Busca uma pesquisa para o editor e o dashboard (confere o dono; admin vê todas)' })
  @ApiOkResponse({ type: Formulario })
  @ApiNotFoundResponse({ description: 'Pesquisa não encontrada (ou é de outro usuário)' })
  buscarDetalhes(@Param('id', ParseIntPipe) id: number, @UsuarioLogado() usuario: Usuario) {
    return this.formularios.buscarDoUsuario(id, usuario);
  }

  @Post()
  @ApiOperation({ summary: 'Cria uma pesquisa (o dono é quem está logado)' })
  @ApiCreatedResponse({ type: Formulario })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  criar(@Body() dados: FormularioDto, @UsuarioLogado() usuario: Usuario) {
    return this.formularios.criar(dados, usuario);
  }

  @Post('lote')
  @HttpCode(200)
  @ApiOperation({ summary: 'Ação em várias pesquisas de uma vez (mover, etiquetar, arquivar, favoritar, encerrar, excluir)' })
  @ApiOkResponse({ description: '{ afetadas: número de pesquisas alteradas }' })
  @ApiBadRequestResponse({ description: 'Ação ou dados inválidos' })
  lote(@Body() dados: LoteDto, @UsuarioLogado() usuario: Usuario) {
    return this.formularios.lote(dados, usuario);
  }

  @Post(':id/duplicar')
  @ApiOperation({ summary: 'Cria uma cópia da pesquisa (sem as respostas)' })
  @ApiCreatedResponse({ type: Formulario })
  @ApiNotFoundResponse({ description: 'Pesquisa não encontrada' })
  duplicar(@Param('id', ParseIntPipe) id: number, @UsuarioLogado() usuario: Usuario) {
    return this.formularios.duplicar(id, usuario);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Altera uma pesquisa' })
  @ApiOkResponse({ type: Formulario })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  @ApiNotFoundResponse({ description: 'Pesquisa não encontrada' })
  alterar(@Param('id', ParseIntPipe) id: number, @Body() dados: FormularioDto, @UsuarioLogado() usuario: Usuario) {
    return this.formularios.alterar(id, dados, usuario);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Exclui a pesquisa e as respostas dela' })
  @ApiNoContentResponse({ description: 'Excluída' })
  @ApiNotFoundResponse({ description: 'Pesquisa não encontrada' })
  excluir(@Param('id', ParseIntPipe) id: number, @UsuarioLogado() usuario: Usuario) {
    return this.formularios.excluir(id, usuario);
  }

  @Publico()
  @Post(':id/visualizacoes')
  @HttpCode(204)
  @ApiOperation({ summary: 'Conta uma visualização do link (usada na taxa de conclusão). Pública' })
  @ApiNoContentResponse({ description: 'Contada' })
  registrarVisualizacao(@Param('id', ParseIntPipe) id: number) {
    return this.formularios.registrarVisualizacao(id);
  }

  @Publico()
  @Post(':id/progresso')
  @HttpCode(204)
  @ApiOperation({ summary: 'Registra até onde uma visita chegou (funil de abandono). Pública' })
  @ApiNoContentResponse({ description: 'Registrado' })
  @ApiBadRequestResponse({ description: 'Sessão inválida' })
  registrarProgresso(@Param('id', ParseIntPipe) id: number, @Body() dados: ProgressoDto) {
    return this.sessoes.registrar(id, dados);
  }

  @Get(':id/sessoes')
  @ApiOperation({ summary: 'Lista as visitas do link (perguntas respondidas e se concluiu), para o funil' })
  @ApiOkResponse({ type: [Sessao] })
  async listarSessoes(@Param('id', ParseIntPipe) id: number, @UsuarioLogado() usuario: Usuario) {
    await this.formularios.buscarDoUsuario(id, usuario);
    return this.sessoes.listar(id);
  }

  @Put(':id/segmentos')
  @ApiOperation({ summary: 'Salva os segmentos do dashboard (substitui a lista inteira)' })
  @ApiOkResponse({ description: 'Lista de segmentos salva' })
  @ApiBadRequestResponse({ description: 'Segmento inválido' })
  salvarSegmentos(@Param('id', ParseIntPipe) id: number, @Body() corpo: SegmentosDto, @UsuarioLogado() usuario: Usuario) {
    return this.formularios.salvarSegmentos(id, corpo.segmentos, usuario);
  }

  @Get(':id/respostas')
  @ApiOperation({ summary: 'Lista as respostas da pesquisa (mais recentes primeiro)' })
  @ApiOkResponse({ type: [Resposta] })
  async listarRespostas(@Param('id', ParseIntPipe) id: number, @UsuarioLogado() usuario: Usuario) {
    await this.formularios.buscarDoUsuario(id, usuario);
    return this.respostas.listar(id);
  }

  @Publico()
  @Post(':id/respostas')
  @ApiOperation({ summary: 'Envia uma resposta (confere obrigatórias, tipos e ramificação). Pública' })
  @ApiCreatedResponse({ type: Resposta })
  @ApiBadRequestResponse({ description: 'Resposta inválida ou pesquisa encerrada' })
  enviarResposta(@Param('id', ParseIntPipe) id: number, @Body() corpo: RespostaDto) {
    return this.respostas.enviar(id, corpo);
  }

  @Get(':id/exportar')
  @ApiOperation({ summary: 'Baixa o Excel (resumo + todas as respostas + abas por ramificação)' })
  @ApiProduces('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  @ApiOkResponse({ description: 'Arquivo .xlsx' })
  async exportar(@Param('id', ParseIntPipe) id: number, @UsuarioLogado() usuario: Usuario, @Res() res: Response) {
    const formulario = await this.formularios.buscarDoUsuario(id, usuario);
    const respostas = await this.respostas.listar(id);
    const arquivo = await this.exportacao.gerar(formulario, respostas);
    const nome = `pesquisa-${id}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${nome}"`);
    res.send(arquivo);
  }
}
