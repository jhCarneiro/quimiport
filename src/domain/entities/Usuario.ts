import { randomUUID } from "node:crypto";

export enum PerfilUsuario {
  ADMINISTRADOR = "ADMINISTRADOR",
  OPERADOR = "OPERADOR",
  DESPACHANTE = "DESPACHANTE",
}

export interface UsuarioProps {
  id?: string;
  nome: string;
  email: string;
  login: string;
  senhaHash: string;
  perfil: PerfilUsuario;
  criadoEm?: Date;
  atualizadoEm?: Date;
}

export class Usuario {
  private props: Required<UsuarioProps>;

  private validar(props: UsuarioProps): void {
    if (!props.nome.trim()) {
      throw new Error("O nome é obrigatório.");
    }

    if (!props.email.trim()) {
      throw new Error("O e-mail é obrigatório.");
    }

    if (!props.login.trim()) {
      throw new Error("O login é obrigatório.");
    }

    if (!props.senhaHash.trim()) {
      throw new Error("O hash da senha é obrigatório.");
    }

    if (!Object.values(PerfilUsuario).includes(props.perfil)) {
      throw new Error("Perfil de usuário inválido.");
    }
  }

  constructor(props: UsuarioProps) {
    this.validar(props);
    const agora = new Date();

    this.props = {
      ...props,
      id: props.id ?? randomUUID(),
      criadoEm: new Date(props.criadoEm ?? agora),
      atualizadoEm: new Date(props.atualizadoEm ?? agora) ,
    };
  }

  get id(): string {
    return this.props.id;
  }
  get nome(): string {
    return this.props.nome;
  }
  get email(): string {
    return this.props.email;
  }
  get login(): string {
    return this.props.login;
  }
  get senhaHash(): string {
    return this.props.senhaHash;
  }
  get perfil(): PerfilUsuario {
    return this.props.perfil;
  }
  get criadoEm(): Date {
    return new Date(this.props.criadoEm);
  }
  get atualizadoEm(): Date {
    return new Date(this.props.atualizadoEm);
  }

  public atualizarDados(nome: string, email: string): void {
    const novosDados = {
      ...this.props,
      nome,
      email,
    };

    this.validar(novosDados);

    this.props = {
      ...novosDados,
      atualizadoEm: new Date(),
    };
  }
  public atualizarSenha(senhaHash: string): void {
    const novaSenha = {
      ...this.props,
      senhaHash,
    };

    this.validar(novaSenha);

    this.props = {
      ...novaSenha,
      atualizadoEm: new Date(),
    };
  }
}
