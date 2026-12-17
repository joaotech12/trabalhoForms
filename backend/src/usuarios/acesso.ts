import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { Usuario } from './usuario.entity';
import { UsuariosService } from './usuarios.service';

// ---------- Marcações usadas nos controllers ----------

// @Publico(): a rota funciona sem login (link público da pesquisa, login)
export const Publico = () => SetMetadata('publico', true);

// @SoAdmin(): só quem tem perfil admin entra
export const SoAdmin = () => SetMetadata('soAdmin', true);

// @UsuarioLogado() usuario: Usuario => quem fez o pedido (colocado na requisição pelo guard)
export const UsuarioLogado = createParamDecorator(
  (_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<RequisicaoComUsuario>().usuario,
);

type RequisicaoComUsuario = Request & { usuario?: Usuario };

// Admin vê tudo; usuário normal só o que é dele
export const podeAcessar = (usuario: Usuario, donoId: number | null) => usuario.perfil === 'admin' || donoId === usuario.id;

// ---------- Guard: roda antes de TODA rota (registrado como APP_GUARD em usuarios.module.ts) ----------
@Injectable()
export class AcessoGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly usuarios: UsuariosService,
  ) {}

  async canActivate(ctx: ExecutionContext) {
    const alvos = [ctx.getHandler(), ctx.getClass()];
    if (this.reflector.getAllAndOverride<boolean>('publico', alvos)) return true;

    // O site manda o cabeçalho "Authorization: Bearer <token>"
    const requisicao = ctx.switchToHttp().getRequest<RequisicaoComUsuario>();
    const [tipo, token] = (requisicao.headers.authorization ?? '').split(' ');
    if (tipo !== 'Bearer' || !token) throw new UnauthorizedException('Faça login para continuar');

    let id: number;
    try {
      id = (await this.jwt.verifyAsync<{ sub: number }>(token)).sub; // confere assinatura e validade
    } catch {
      throw new UnauthorizedException('Sessão expirada. Faça login de novo.');
    }

    // Busca no banco a cada pedido: se o usuário foi excluído ou mudou de perfil, vale na hora
    const usuario = await this.usuarios.buscar(id).catch(() => null);
    if (!usuario) throw new UnauthorizedException('Usuário não existe mais');
    if (this.reflector.getAllAndOverride<boolean>('soAdmin', alvos) && usuario.perfil !== 'admin') {
      throw new ForbiddenException('Só administradores podem fazer isso');
    }
    requisicao.usuario = usuario;
    return true;
  }
}
