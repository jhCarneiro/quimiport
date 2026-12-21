import { describe, it, expect, beforeEach } from "vitest";
import { Usuario, PerfilUsuario } from "../../domain/entities/Usuario";
import { InMemoryUsuarioRepository } from "./InMemoryUsuarioRepository";

describe("InMemoryUsuarioRepository", () => {
  let repository: InMemoryUsuarioRepository;

  beforeEach(() => {
    repository = new InMemoryUsuarioRepository();
  });

  function criarUsuario(
    login: string = "carlos",
    perfil: PerfilUsuario = PerfilUsuario.OPERADOR,
  ): Usuario {
    return new Usuario({
      nome: "Carlos Silva",
      email: `${login}@email.com`,
      login,
      senhaHash: "hash_exemplo",
      perfil,
    });
  }

  it("deve salvar e recuperar um usuario pelo ID", async () => {
    const usuario = criarUsuario();

    await repository.salvar(usuario);

    const encontrado = await repository.buscarPorId(usuario.id);

    expect(encontrado).not.toBeNull();
    expect(encontrado?.id).toBe(usuario.id);
    expect(encontrado?.nome).toBe(usuario.nome);
    expect(encontrado?.email).toBe(usuario.email);
    expect(encontrado?.login).toBe(usuario.login);
    expect(encontrado?.perfil).toBe(usuario.perfil);
    expect(encontrado?.senhaHash).toBe(usuario.senhaHash);
  });

  it("deve buscar um usuario pelo login", async () => {
    const usuario = criarUsuario();
    await repository.salvar(usuario);

    const encontrado = await repository.buscarPorLogin(usuario.login);

    expect(encontrado?.id).toBe(usuario.id);
  });

  it("deve retornar null para um ID inexistente", async () => {
    const resultado = await repository.buscarPorId("inexistente");

    expect(resultado).toBeNull();
  });

  it("deve retornar null para um login inexistente", async () => {
    const resultado = await repository.buscarPorLogin("inexistente");

    expect(resultado).toBeNull();
  });

  it("nao deve salvar usuarios com o mesmo login", async () => {
    await repository.salvar(criarUsuario("carlos"));

    const duplicidade = criarUsuario("carlos", PerfilUsuario.DESPACHANTE);

    await expect(repository.salvar(duplicidade)).rejects.toThrow(
      "Usuário já cadastrado.",
    );
  });

  it("não deve salvar duas vezes o mesmo usuário", async () => {
    const usuario = criarUsuario();

    await repository.salvar(usuario);

    await expect(repository.salvar(usuario)).rejects.toThrow(
      "Usuário já cadastrado.",
    );
  });

  it("deve atualizar os dados de um usuario", async () => {
    const usuario = criarUsuario();
    await repository.salvar(usuario);

    usuario.atualizarDados("Carlos Oliveira", "novo@email.com");

    await repository.atualizar(usuario);

    const encontrado = await repository.buscarPorId(usuario.id);

    expect(encontrado?.nome).toBe("Carlos Oliveira");
    expect(encontrado?.email).toBe("novo@email.com");
    expect(encontrado?.login).toBe("carlos");
  });

  it("deve atualizar o hash de senha", async () => {
    const usuario = criarUsuario();
    await repository.salvar(usuario);

    usuario.atualizarSenha("novaSenha");

    await repository.atualizar(usuario);

    const encontrado = await repository.buscarPorId(usuario.id);

    expect(encontrado?.senhaHash).toBe("novaSenha");
  });

  it("nao deve atualizar um usuario inexistente", async () => {
    const usuario = criarUsuario();

    await expect(repository.atualizar(usuario)).rejects.toThrow(
      "Usuário não encontrado.",
    );
  });

  it("deve excluir um usuario", async () => {
    const usuario = criarUsuario();
    await repository.salvar(usuario);
    await repository.excluir(usuario.id);

    const encontrado = await repository.buscarPorId(usuario.id);

    expect(encontrado).toBeNull();
  });

  it("nao deve excluir usuario inexistente", async () => {
    await expect(repository.excluir("inexistente")).rejects.toThrow(
      "Usuário não encontrado.",
    );
  });

  it("deve listar somente do perfil informado", async () => {
    await repository.salvar(criarUsuario("operador", PerfilUsuario.OPERADOR));
    await repository.salvar(criarUsuario("admin", PerfilUsuario.ADMINISTRADOR));
    await repository.salvar(
      criarUsuario("despachante", PerfilUsuario.DESPACHANTE),
    );

    const resultado = await repository.listar({
      perfil: PerfilUsuario.OPERADOR,
      pagina: 1,
      limite: 10,
    });

    expect(resultado.total).toBe(1);
    expect(resultado.usuarios).toHaveLength(1);
    expect(resultado.usuarios[0]?.login).toBe("operador");
  });

  it("deve filtrar usuarios parcialmente pelo login", async () => {
    await repository.salvar(criarUsuario("carlos"));
    await repository.salvar(criarUsuario("carlos123"));
    await repository.salvar(criarUsuario("jhonatha"));

    const resultado = await repository.listar({
      perfil: PerfilUsuario.OPERADOR,
      pagina: 1,
      limite: 10,
      login: "carlos",
    });

    expect(resultado.total).toBe(2);
    expect(resultado.usuarios).toHaveLength(2);
  });

  it("deve ignorar maiusculas e minusculas no filtro de login", async () => {
    await repository.salvar(criarUsuario("carlos"));

    const resultado = await repository.listar({
      perfil: PerfilUsuario.OPERADOR,
      pagina: 1,
      limite: 10,
      login: "CarLOS",
    });

    expect(resultado.total).toBe(1);
  });

  it("deve ordenar e paginar os usuarios corretamente", async () => {
    await repository.salvar(criarUsuario("operador3"));
    await repository.salvar(criarUsuario("operador1"));
    await repository.salvar(criarUsuario("operador5"));
    await repository.salvar(criarUsuario("operador2"));
    await repository.salvar(criarUsuario("operador4"));

    const resultado = await repository.listar({
      perfil: PerfilUsuario.OPERADOR,
      pagina: 2,
      limite: 2,
    });

    expect(resultado.total).toBe(5);
    expect(resultado.usuarios).toHaveLength(2);

    expect(resultado.usuarios[0]?.login).toBe("operador3");
    expect(resultado.usuarios[1]?.login).toBe("operador4");
  });

  it("deve retornar ua lista vazia para uma pagina sem registros", async () => {
    await repository.salvar(criarUsuario());

    const resultado = await repository.listar({
      perfil: PerfilUsuario.OPERADOR,
      pagina: 2,
      limite: 10,
    });

    expect(resultado.usuarios).toHaveLength(0);
    expect(resultado.total).toBe(1);
  });

  it("não deve alterar os dados armazenados ao modificar o objeto origial", async () => {
    const usuario = criarUsuario();
    await repository.salvar(usuario);

    usuario.atualizarDados("Nome Alterado", "alterado@email.com");

    const encontrado = await repository.buscarPorId(usuario.id);

    expect(encontrado?.nome).toBe("Carlos Silva");
  });

  it("na deve persistir alterações sem chamar atualizar", async () => {
    const usuario = criarUsuario();
    await repository.salvar(usuario);
    const encontrar = await repository.buscarPorId(usuario.id);

    if (!encontrar) {
      throw new Error("Usuário deveria existir.");
    }

    encontrar.atualizarDados("Nome Alterado", "novo@email.com");

    const recuperado = await repository.buscarPorId(usuario.id);

    expect(recuperado?.nome).toBe("Carlos Silva");
  });

  it("deve retornar cópias independentes na listagem", async () => {
    const usuario = criarUsuario();

    await repository.salvar(usuario);

    const encontrado = await repository.listar({
      perfil: PerfilUsuario.OPERADOR,
      pagina: 1,
      limite: 10,
    });

    const usuarioListado = encontrado.usuarios[0];

    if (!usuarioListado) {
      throw new Error("Usuário deveria existir.");
    }

    usuarioListado.atualizarDados("Nome Alterado", "alterado@email.com");

    const resultado = await repository.buscarPorId(usuario.id);

    expect(resultado?.nome).toBe("Carlos Silva");
    expect(resultado?.email).toBe(usuario.email);
  });

  it("deve retornar uma cópa independente na busca pelo login", async () => {
    await repository.salvar(criarUsuario());
    const encontrado = await repository.buscarPorLogin("carlos");

    if (!encontrado) {
      throw new Error("Usuário deveria existir");
    }

    encontrado.atualizarSenha("novaSenha");

    const recuperado = await repository.buscarPorLogin("carlos");

    expect(recuperado?.senhaHash).toBe("hash_exemplo");
  });
});
