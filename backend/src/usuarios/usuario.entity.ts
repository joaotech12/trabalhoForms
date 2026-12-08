import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Perfis de acesso: admin vê tudo e cadastra usuários; usuario vê só as próprias pesquisas
export const PERFIS = ['admin', 'usuario'] as const;
export type Perfil = (typeof PERFIS)[number];

@Entity('usuarios')
export class Usuario {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Maria Souza' })
  @Column({ length: 100 })
  nome: string;

  @ApiProperty({ example: 'maria@empresa.com' })
  @Column({ length: 150, unique: true })
  email: string;

  // select: false = nunca vem nas buscas normais, só quando pedido de propósito (no login)
  @Column({ name: 'senha_hash', length: 100, select: false })
  senhaHash: string;

  @ApiProperty({ enum: PERFIS, example: 'usuario' })
  @Column({ length: 10, default: 'usuario' })
  perfil: Perfil;

  @ApiProperty()
  @Column({ name: 'criado_em', type: 'datetime' })
  criadoEm: Date;
}
