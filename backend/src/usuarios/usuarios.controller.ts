import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { SoAdmin, UsuarioLogado } from './acesso';
import { AlterarUsuarioDto, UsuarioDto } from './usuario.dto';
import { Usuario } from './usuario.entity';
import { UsuariosService } from './usuarios.service';

// Todas as rotas daqui são só para administradores
@SoAdmin()
@ApiTags('Usuários (só admin)')
@ApiBearerAuth()
@ApiForbiddenResponse({ description: 'Quem está logado não é administrador' })
@Controller('api/usuarios')
export class UsuariosController {
  constructor(private readonly usuarios: UsuariosService) {}

  @Get()
  @ApiOperation({ summary: 'Lista os usuários' })
  @ApiOkResponse({ type: [Usuario] })
  listar() {
    return this.usuarios.listar();
  }

  @Post()
  @ApiOperation({ summary: 'Cadastra um usuário (perfil admin ou usuario)' })
  @ApiCreatedResponse({ type: Usuario })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  @ApiConflictResponse({ description: 'E-mail já cadastrado' })
  criar(@Body() dados: UsuarioDto) {
    return this.usuarios.criar(dados);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Altera nome, perfil ou senha (só o que vier no corpo)' })
  @ApiOkResponse({ type: Usuario })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado' })
  alterar(@Param('id', ParseIntPipe) id: number, @Body() dados: AlterarUsuarioDto, @UsuarioLogado() eu: Usuario) {
    return this.usuarios.alterar(id, dados, eu);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Exclui um usuário (as pesquisas dele ficam sem dono, visíveis para o admin)' })
  @ApiNoContentResponse({ description: 'Excluído' })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado' })
  excluir(@Param('id', ParseIntPipe) id: number, @UsuarioLogado() eu: Usuario) {
    return this.usuarios.excluir(id, eu);
  }
}
