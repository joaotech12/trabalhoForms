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

// "Minha conta": a própria pessoa muda o nome e/ou a senha.
// Para trocar a senha precisa informar a atual (protege quem esqueceu o computador logado).
// E-mail e perfil não mudam aqui: o perfil só o admin troca.
export class AlterarMinhaContaDto {
  @ApiPropertyOptional({ example: 'Maria S.' })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Informe o nome' })
  @MaxLength(100)
  nome?: string;

  @ApiPropertyOptional({ example: 'senha123', description: 'Obrigatória quando novaSenha vier' })
  @IsOptional()
  @IsString()
  senhaAtual?: string;

  @ApiPropertyOptional({ example: 'novaSenha123', minLength: 6 })
  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'A nova senha precisa ter pelo menos 6 caracteres' })
  @MaxLength(72)
  novaSenha?: string;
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
