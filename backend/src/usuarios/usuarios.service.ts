import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { compare, hash } from 'bcryptjs';
import { Repository } from 'typeorm';
import { AlterarMinhaContaDto, AlterarUsuarioDto, UsuarioDto } from './usuario.dto';
import { Usuario } from './usuario.entity';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario) private readonly usuarios: Repository<Usuario>,
    private readonly jwt: JwtService,
  ) {}

  // ---------- Login ----------

  // Tela "Criar Conta": a PRIMEIRA conta do sistema vira admin; as outras, usuário normal.
  // O perfil enviado no corpo é ignorado: ninguém se cadastra como admin sozinho.
  async cadastrar(dados: UsuarioDto) {
    const primeira = (await this.usuarios.count()) === 0;
    await this.criar({ ...dados, perfil: primeira ? 'admin' : 'usuario' });
    return this.entrar(dados.email, dados.senha); // já entra logado
  }

  // Confere e-mail e senha e devolve o token (o "crachá" que o site manda em cada pedido)
  async entrar(email: string, senha: string) {
    const usuario = await this.usuarios
      .createQueryBuilder('u')
      .addSelect('u.senhaHash') // a senha não vem por padrão (select: false na entity)
      .where('u.email = :email', { email: this.limparEmail(email) })
      .getOne();
    // Mesma mensagem nos dois casos: não revela se o e-mail existe
    if (!usuario || !(await compare(senha, usuario.senhaHash))) {
      throw new UnauthorizedException('E-mail ou senha incorretos');
    }
    const { senhaHash: _, ...semSenha } = usuario;
    return { token: await this.jwt.signAsync({ sub: usuario.id }), usuario: semSenha };
  }

  // ---------- Cadastro (só admin) ----------

  listar() {
    return this.usuarios.find({ order: { nome: 'ASC' } });
  }

  async buscar(id: number) {
    const usuario = await this.usuarios.findOneBy({ id });
    if (!usuario) throw new NotFoundException('Usuário não encontrado');
    return usuario;
  }

  async criar(dados: UsuarioDto) {
    const email = this.limparEmail(dados.email);
    if (await this.usuarios.existsBy({ email })) throw new ConflictException('Já existe um usuário com este e-mail');
    const novo = this.usuarios.create({
      nome: dados.nome.trim(),
      email,
      senhaHash: await hash(dados.senha, 10), // nunca guardamos a senha, só o hash
      perfil: dados.perfil ?? 'usuario',
      criadoEm: new Date(),
    });
    try {
      await this.usuarios.save(novo);
    } catch (e) {
      // Dois cadastros com o mesmo e-mail ao mesmo tempo: o UNIQUE do banco barra o segundo
      if ((e as { code?: string }).code === 'ER_DUP_ENTRY') throw new ConflictException('Já existe um usuário com este e-mail');
      throw e;
    }
    return this.buscar(novo.id); // busca de novo para devolver sem o hash
  }

  async alterar(id: number, dados: AlterarUsuarioDto, quemPede: Usuario) {
    await this.buscar(id);
    // Assim sempre sobra pelo menos um admin: quem está logado não tira o próprio acesso
    if (id === quemPede.id && dados.perfil && dados.perfil !== 'admin') {
      throw new BadRequestException('Você não pode tirar o seu próprio acesso de administrador');
    }
    const mudancas: Partial<Usuario> = {};
    if (dados.nome !== undefined) mudancas.nome = dados.nome.trim();
    if (dados.perfil !== undefined) mudancas.perfil = dados.perfil;
    if (dados.senha !== undefined) mudancas.senhaHash = await hash(dados.senha, 10);
    if (Object.keys(mudancas).length) await this.usuarios.update({ id }, mudancas);
    return this.buscar(id);
  }

  // "Minha conta": cada um muda o próprio nome e a própria senha (o perfil não muda aqui)
  async alterarMinhaConta(eu: Usuario, dados: AlterarMinhaContaDto) {
    const mudancas: Partial<Usuario> = {};
    if (dados.nome !== undefined) mudancas.nome = dados.nome.trim();

    if (dados.novaSenha !== undefined) {
      if (!dados.senhaAtual) throw new BadRequestException('Informe a senha atual para trocar a senha');
      const comSenha = await this.usuarios
        .createQueryBuilder('u')
        .addSelect('u.senhaHash') // a senha não vem por padrão (select: false na entity)
        .where('u.id = :id', { id: eu.id })
        .getOne();
      // 400 e não 401: com 401 o site entenderia "sessão vencida" e mandaria para o login
      if (!comSenha || !(await compare(dados.senhaAtual, comSenha.senhaHash))) {
        throw new BadRequestException('A senha atual não confere');
      }
      mudancas.senhaHash = await hash(dados.novaSenha, 10);
    }

    if (Object.keys(mudancas).length) await this.usuarios.update({ id: eu.id }, mudancas);
    return this.buscar(eu.id);
  }

  async excluir(id: number, quemPede: Usuario) {
    if (id === quemPede.id) throw new BadRequestException('Você não pode excluir a própria conta');
    await this.buscar(id);
    // As pesquisas dele ficam sem dono (ON DELETE SET NULL) e continuam visíveis para o admin
    await this.usuarios.delete({ id });
  }

  private limparEmail(email: string) {
    return email.trim().toLowerCase();
  }
}
