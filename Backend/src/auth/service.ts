
import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

import { User } from './entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();

    const existente = await this.usersRepository.findOne({
      where: { email },
    });

    if (existente) {
      throw new ConflictException('Este e-mail já está cadastrado');
    }

    const senhaHash = await bcrypt.hash(dto.senha, 12);

    const user = this.usersRepository.create({
      nome: dto.nome.trim(),
      email,
      senha: senhaHash,
    });

    try {
      await this.usersRepository.save(user);
    } catch (error) {
      if (error?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Este e-mail já está cadastrado');
      }
      throw error;
    }

    return {
      message: 'Cadastro realizado com sucesso!',
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
      },
    };
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();

    const user = await this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.senha')
      .where('user.email = :email', { email })
      .getOne();

    if (!user) {
      throw new UnauthorizedException('E-mail ou senha incorretos');
    }

    const senhaCorreta = await bcrypt.compare(
      dto.senha,
      user.senha,
    );

    if (!senhaCorreta) {
      throw new UnauthorizedException('E-mail ou senha incorretos');
    }

    const token = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
    });

    return {
      message: 'Login realizado com sucesso!',
      access_token: token,
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
      },
    };
  }
}
