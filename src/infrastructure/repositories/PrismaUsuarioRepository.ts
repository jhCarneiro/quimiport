import { Usuario, PerfilUsuario } from "../../domain/entities/Usuario";

import {
  UsuarioRepository,
  FiltrosUsuario,
  ResultadoPaginadoUsuarios,
} from "../../application/repositories/UsuarioRepository";

import {
  Prisma,
  PrismaClient,
  Usuario as UsuarioPrisma,
} from "../../generated/prisma/client";

import { prisma } from "../database/prisma";

export class PrismaUsuarioRepository implements UsuarioRepository {

  constructor(private readonly banco: PrismaClient = prisma) {}

  private converterParaDominio(registro: UsuarioPrisma): Usuario {
    return new Usuario({
      id: registro.id,
      nome: registro.nome,
      email: registro.email,
      login: registro.login,
      senhaHash: registro.senhaHash,
      perfil: PerfilUsuario[registro.perfil],
      criadoEm: registro.criadoEm,
      atualizadoEm: registro.atualizadoEm,
    });
  }

  async salvar(usuario: Usuario): Promise<void> {
    try {
      await this.banco.usuario.create({
        data: {
          id: usuario.id,
          nome: usuario.nome,
          email: usuario.email,
          login: usuario.login,
          senhaHash: usuario.senhaHash,
          perfil: usuario.perfil,
          criadoEm: usuario.criadoEm,
          atualizadoEm: usuario.atualizadoEm,
        },
      });
    } catch (erro) {
      if (
        erro instanceof Prisma.PrismaClientKnownRequestError &&
        erro.code === "P2002"
      ) {
        throw new Error("Usuário já cadastrado.");;
      }
      throw erro;
    }
  }

  async buscarPorId(id: string): Promise<Usuario | null> {
    const registro = await this.banco.usuario.findUnique({
      where: {
        id,
      },
    });

    return registro ? this.converterParaDominio(registro) : null;
  }

  async buscarPorLogin(login: string): Promise<Usuario | null> {
    const registro = await this.banco.usuario.findUnique({
      where: {
        login,
      },
    });

    return registro ? this.converterParaDominio(registro) : null;
  }

  async listar(filtros: FiltrosUsuario): Promise<ResultadoPaginadoUsuarios> {
    const where: Prisma.UsuarioWhereInput = {
      perfil: filtros.perfil,
    };

    if (filtros.login) {
      where.login = {
        contains: filtros.login.replace(/[\\%_]/g, "\\$&"),
        mode: "insensitive",
      };
    }

    const skip = (filtros.pagina - 1) * filtros.limite;

    const [registros, total] = await this.banco.$transaction([
      this.banco.usuario.findMany({
        where,
        skip,
        take: filtros.limite,
        orderBy: {
          login: "asc",
        },
      }),

      this.banco.usuario.count({
        where,
      }),
    ]);

    return {
      usuarios: registros.map((registro) =>
        this.converterParaDominio(registro),
      ),
      total,
    };
  }

  async atualizar(usuario: Usuario): Promise<void> {
    try {
      await this.banco.usuario.update({
        where: {
          id: usuario.id,
        },
        data: {
          nome: usuario.nome,
          email: usuario.email,
          senhaHash: usuario.senhaHash,
          atualizadoEm: usuario.atualizadoEm,
        },
      });
    } catch (erro) {
      if (
        erro instanceof Prisma.PrismaClientKnownRequestError &&
        erro.code === "P2025"
      ) {
        throw new Error("Usuário não encontrado.");
      }

      throw erro;
    }
  }

  async excluir(id: string): Promise<void> {
    try {
      await this.banco.usuario.delete({
        where: {
          id,
        },
      });
    } catch (erro) {
      if (
        erro instanceof Prisma.PrismaClientKnownRequestError &&
        erro.code === "P2025"
      ) {
        throw new Error("Usuário não encontrado");
      }

      throw erro;
    }
  }
}
