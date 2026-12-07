import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Publico, UsuarioLogado } from './acesso';
import { LoginDto, UsuarioDto } from './usuario.dto';
import { Usuario } from './usuario.entity';
import { UsuariosService } from './usuarios.service';

@ApiTags('Login')
@Controller('api/auth')
export class AuthController {
  constructor(private readonly usuarios: UsuariosService) {}

  @Publico()
  @Post('cadastro')
  @ApiOperation({ summary: 'Cria uma conta e já entra (a primeira conta do sistema vira admin; as outras, usuário)' })
  @ApiCreatedResponse({ description: '{ token, usuario }' })
  @ApiConflictResponse({ description: 'E-mail já cadastrado' })
  cadastrar(@Body() dados: UsuarioDto) {
    return this.usuarios.cadastrar(dados);
  }

  @Publico()
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Entra com e-mail e senha e recebe o token (vale 8 horas)' })
  @ApiOkResponse({ description: '{ token, usuario }' })
  @ApiUnauthorizedResponse({ description: 'E-mail ou senha incorretos' })
  entrar(@Body() dados: LoginDto) {
    return this.usuarios.entrar(dados.email, dados.senha);
  }

  @Get('eu')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Dados de quem está logado' })
  @ApiOkResponse({ type: Usuario })
  @ApiUnauthorizedResponse({ description: 'Sem login ou token vencido' })
  eu(@UsuarioLogado() usuario: Usuario) {
    return usuario;
  }
}
