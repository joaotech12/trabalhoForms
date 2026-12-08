import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { PERFIS, type Perfil } from './usuario.entity';

// Login: e-mail e senha
export class LoginDto {
  @ApiProperty({ example: 'admin@empresa.com' })
  @IsEmail({}, { message: 'E-mail inválido' })
  email: string;

  @ApiProperty({ example: 'senha123' })
  @IsString()
  @IsNotEmpty({ message: 'Informe a senha' })
  senha: string;
}

// Cadastro de usuário (pelo admin) e também o primeiro acesso (cria o admin)
export class UsuarioDto {
  @ApiProperty({ example: 'Maria Souza' })
  @IsString()
  @IsNotEmpty({ message: 'Informe o nome' })
  @MaxLength(100)
  nome: string;

  @ApiProperty({ example: 'maria@empresa.com' })
  @IsEmail({}, { message: 'E-mail inválido' })
  @MaxLength(150)
  email: string;

  @ApiProperty({ example: 'senha123', minLength: 6 })
  @IsString()
  @MinLength(6, { message: 'A senha precisa ter pelo menos 6 caracteres' })
  @MaxLength(72) // limite do bcrypt
  senha: string;

  @ApiPropertyOptional({ enum: PERFIS, default: 'usuario' })
  @IsOptional()
  @IsIn(PERFIS, { message: 'Perfil deve ser admin ou usuario' })
  perfil?: Perfil;
}

// Alteração pelo admin: tudo opcional; senha só muda se vier
export class AlterarUsuarioDto {
  @ApiPropertyOptional({ example: 'Maria S.' })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Informe o nome' })
  @MaxLength(100)
  nome?: string;

  @ApiPropertyOptional({ enum: PERFIS })
  @IsOptional()
  @IsIn(PERFIS, { message: 'Perfil deve ser admin ou usuario' })
  perfil?: Perfil;

  @ApiPropertyOptional({ example: 'novaSenha123', minLength: 6 })
  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'A senha precisa ter pelo menos 6 caracteres' })
  @MaxLength(72)
  senha?: string;
}
