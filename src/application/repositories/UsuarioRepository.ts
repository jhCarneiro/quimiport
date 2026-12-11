import { Usuario, PerfilUsuario } from "../../domain/entities/Usuario";

export interface FiltrosUsuario {
  perfil: PerfilUsuario;
  pagina: number;
  limite: number;
  login?: string;
}

export interface ResultadoPaginadoUsuarios {
  usuarios: Usuario[];
  total: number;
}

export interface UsuarioRepository {
  salvar(usuario: Usuario): Promise<void>;

  buscarPorId(id: string): Promise<Usuario | null>;

  buscarPorLogin(login: string): Promise<Usuario | null>;

  listar(filtros: FiltrosUsuario): Promise<ResultadoPaginadoUsuarios>;

  atualizar(usuario: Usuario): Promise<void>;

  excluir(id: string): Promise<void>;
}
