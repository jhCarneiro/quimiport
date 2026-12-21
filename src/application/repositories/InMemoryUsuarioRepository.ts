import { Usuario } from "../../domain/entities/Usuario";
import {
  UsuarioRepository,
  FiltrosUsuario,
  ResultadoPaginadoUsuarios,
} from "./UsuarioRepository";

export class InMemoryUsuarioRepository implements UsuarioRepository {
  private usuarios: Usuario[] = [];

  private copiarUsuario(usuario: Usuario): Usuario {
    return new Usuario({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      login: usuario.login,
      senhaHash: usuario.senhaHash,
      perfil: usuario.perfil,
      criadoEm: usuario.criadoEm,
      atualizadoEm: usuario.atualizadoEm,
    });
  }

  async salvar(usuario: Usuario): Promise<void> {
    const usuarioExistente = this.usuarios.find(
      (item) => item.id === usuario.id || item.login === usuario.login,
    );

    if (usuarioExistente) {
      throw new Error("Usuário já cadastrado.");
    }

    this.usuarios.push(this.copiarUsuario(usuario));
  }

  async buscarPorId(id: string): Promise<Usuario | null> {
    const usuario = this.usuarios.find((item) => item.id === id);

    return usuario ? this.copiarUsuario(usuario) : null;
  }

  async buscarPorLogin(login: string): Promise<Usuario | null> {
    const usuario = this.usuarios.find((item) => item.login === login);

    return usuario ? this.copiarUsuario(usuario) : null;
  }

  async listar(filtros: FiltrosUsuario): Promise<ResultadoPaginadoUsuarios> {
    let usuariosFiltrados = this.usuarios.filter(
      (usuario) => usuario.perfil === filtros.perfil,
    );

    if (filtros.login) {
      const login = filtros.login.toLowerCase();

      usuariosFiltrados = usuariosFiltrados.filter((usuario) =>
        usuario.login.toLowerCase().includes(login),
      );
    }

    usuariosFiltrados.sort((a, b) => a.login.localeCompare(b.login));

    const total = usuariosFiltrados.length;
    const inicio = (filtros.pagina - 1) * filtros.limite;
    const fim = inicio + filtros.limite;
    const usuarios = usuariosFiltrados
      .slice(inicio, fim)
      .map((usuario) => this.copiarUsuario(usuario));

    return { usuarios, total };
  }

  async atualizar(usuario: Usuario): Promise<void> {
    const indice = this.usuarios.findIndex((item) => item.id === usuario.id);

    if (indice === -1) {
      throw new Error("Usuário não encontrado.");
    }

    const loginDuplicado = this.usuarios.some(
      (item) => item.login === usuario.login && item.id !== usuario.id,
    );

    if (loginDuplicado) {
      throw new Error("Login já cadastrado.");
    }

    this.usuarios[indice] = this.copiarUsuario(usuario);
  }

  async excluir(id: string): Promise<void> {
    const indice = this.usuarios.findIndex((item) => item.id === id);

    if (indice === -1) {
      throw new Error("Usuário não encontrado.");
    }

    this.usuarios.splice(indice, 1);
  }
}
