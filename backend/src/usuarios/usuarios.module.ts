import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AcessoGuard } from './acesso';
import { AuthController } from './auth.controller';
import { Usuario } from './usuario.entity';
import { UsuariosController } from './usuarios.controller';
import { UsuariosService } from './usuarios.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Usuario]),
    // O segredo que assina os tokens vem do .env (JWT_SEGREDO); o token vale 8 horas
    JwtModule.register({ secret: process.env.JWT_SEGREDO, signOptions: { expiresIn: '8h' } }),
  ],
  controllers: [AuthController, UsuariosController],
  // APP_GUARD: o AcessoGuard vale para TODAS as rotas da API, de todos os módulos
  providers: [UsuariosService, { provide: APP_GUARD, useClass: AcessoGuard }],
})
export class UsuariosModule {}
