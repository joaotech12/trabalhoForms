import { Controller, Delete, HttpCode, Param, ParseIntPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiNotFoundResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsuarioLogado } from '../usuarios/acesso';
import { Usuario } from '../usuarios/usuario.entity';
import { RespostasService } from './respostas.service';

@ApiTags('Respostas')
@ApiBearerAuth()
@Controller('api/respostas')
export class RespostasController {
  constructor(private readonly respostas: RespostasService) {}

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Exclui uma resposta (só o dono da pesquisa ou o admin)' })
  @ApiNoContentResponse({ description: 'Excluída' })
  @ApiNotFoundResponse({ description: 'Resposta não encontrada' })
  excluir(@Param('id', ParseIntPipe) id: number, @UsuarioLogado() usuario: Usuario) {
    return this.respostas.excluir(id, usuario);
  }
}
