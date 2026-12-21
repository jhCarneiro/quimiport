import {
    describe,
    it,
    expect,
    beforeEach,
    afterEach,
    afterAll
} from "vitest";

import { randomUUID } from "node:crypto";

import { Usuario, PerfilUsuario } from "../../domain/entities/Usuario";

import { PrismaUsuarioRepository } from "./PrismaUsuarioRepository";

import { prisma } from "../database/prisma";

import { garantirBancoDeTeste } from "../../tests/garantirBancoDeTeste";

describe("PrismaUsuarioRepository - Integração", () => {
  let repository: PrismaUsuarioRepository;
  let idsCriados: string[];
  let prefixo: string;

  beforeEach(async () => {
    idsCriados = [];

    garantirBancoDeTeste();

    const resultado = await prisma.$queryRaw<
      Array<{ nome: string }>
    >`SELECT  current_database() AS nome`;

    expect(resultado[0]?.nome).toBe("quimiport_test");

    repository = new PrismaUsuarioRepository(prisma);

    prefixo = `teste-${randomUUID()}-`;
  });

  afterEach(async () => {
    if (idsCriados.length === 0) {
      return;
    }

    garantirBancoDeTeste();

    const resultado = await prisma.$queryRaw<
      Array<{ nome: string }>
    >`SELECT current_database() AS nome`;

    expect(resultado[0]?.nome).toBe("quimiport_test");

    await prisma.usuario.deleteMany({
      where: {
        id: {
          in: idsCriados,
        },
      },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  function criarUsuario(
    login: string = "carlos",
    perfil: PerfilUsuario = PerfilUsuario.OPERADOR,
  ): Usuario {
    return new Usuario({
      nome: "Carlos Silva",
      email: `${prefixo}${login}@email.com`,
      login: `${prefixo}${login}`,
      senhaHash: "hash_exemplo",
      perfil,
    });
  }

  async function salvarUsuario(usuario: Usuario): Promise<void> {
    await repository.salvar(usuario);

    idsCriados.push(usuario.id);
  }

  it("deve salvar e recuperar um usuário pelo ID", async () => {
    const usuario = criarUsuario();

    await salvarUsuario(usuario);

    const encontrado = await repository.buscarPorId(usuario.id);

    expect(encontrado).toBeInstanceOf(Usuario);
    expect(encontrado?.id).toBe(usuario.id);
    expect(encontrado?.nome).toBe(usuario.nome);
    expect(encontrado?.email).toBe(usuario.email);
    expect(encontrado?.login).toBe(usuario.login);
    expect(encontrado?.perfil).toBe(usuario.perfil);
    expect(encontrado?.senhaHash).toBe(usuario.senhaHash);

    expect(encontrado?.criadoEm.getTime()).toBe(usuario.criadoEm.getTime());

    expect(encontrado?.atualizadoEm.getTime()).toBe(
      usuario.atualizadoEm.getTime(),
    );
  });

  it("deve buscar um usuário pelo login", async () => {
    const usuario = criarUsuario();

    await salvarUsuario(usuario);

    const encontrado = await repository.buscarPorLogin(usuario.login);

    expect(encontrado?.id).toBe(usuario.id);
    expect(encontrado?.login).toBe(usuario.login);
  });

  it("deve retornar null para um id inexistente", async () => {
    const resultado = await repository.buscarPorId(randomUUID())
     expect(resultado).toBeNull();
  });

  it("deve retornar null para um login inexistente", async () => {
    const resultado = await repository.buscarPorLogin(`${prefixo}jhonatha`)
    expect(resultado).toBeNull();
  });

  it("não deve cadastrar usuários com o mesmo login", async () => {
    const usuario = criarUsuario("carlos");
    await salvarUsuario(usuario);

    const duplicado = criarUsuario("carlos", PerfilUsuario.DESPACHANTE);

    await expect(salvarUsuario(duplicado)).rejects.toThrow(
      "Usuário já cadastrado",
    );
  });

  it("não deve cadastrar duas vezes o mesmo usuario", async () => {
    const usuario = criarUsuario("carlos");
    await salvarUsuario(usuario);

    await expect(salvarUsuario(usuario)).rejects.toThrow(
      "Usuário já cadastrado",
    );
  });

  it("deve atualizar os dados de um usuario", async () => {
    const usuario = criarUsuario();
    await salvarUsuario(usuario);

    usuario.atualizarDados("carlos oliveira", "novo@email.com");
    await repository.atualizar(usuario);

    const encontrado = await repository.buscarPorId(usuario.id);

    expect(encontrado?.id).toBe(usuario.id);
    expect(encontrado?.nome).toBe("carlos oliveira");
    expect(encontrado?.email).toBe("novo@email.com");
    expect(encontrado?.login).toBe(usuario.login);
  });

  it("deve atualizar a hash da senha", async () => {
    const usuario = criarUsuario();
    await salvarUsuario(usuario);

    usuario.atualizarSenha("novasenha");
    await repository.atualizar(usuario);

    const encontrado = await repository.buscarPorId(usuario.id);

    expect(encontrado?.senhaHash).toBe("novasenha");
  });

  it("não deve atualizar um usuário inexistente", async () => {
    const Usuario = criarUsuario();

    await expect(repository.atualizar(Usuario)).rejects.toThrow(
      "Usuário não encontrado",
    );
  });

  it("deve excluir um usuário do PostgreSQL", async () => {
    const usuario = criarUsuario();
    await salvarUsuario(usuario);

    await repository.excluir(usuario.id);

    const encontrado = await repository.buscarPorId(usuario.id);

    expect(encontrado).toBeNull();
  });

  it("não deve excluir um usuário inexistente", async () => {
    await expect(repository.excluir(randomUUID())).rejects.toThrow(
      "Usuário não encontrado",
    );
  });

  it("deve listar somente do perfil informado", async () => {
    await salvarUsuario(criarUsuario("operador", PerfilUsuario.OPERADOR));
    await salvarUsuario(criarUsuario("admim", PerfilUsuario.ADMINISTRADOR));
    await salvarUsuario(criarUsuario("despachante", PerfilUsuario.DESPACHANTE));

    const resultado = await repository.listar({
      perfil: PerfilUsuario.DESPACHANTE,
      pagina: 1,
      limite: 10,
      login: prefixo,
    });

    expect(resultado.total).toBe(1);
    expect(resultado.usuarios).toHaveLength(1);
    expect(resultado.usuarios[0]?.perfil).toBe(PerfilUsuario.DESPACHANTE);
    expect(resultado.usuarios[0]?.login).toBe(`${prefixo}despachante`);
  });

  it("deve filtrar usuários parcialmente pelo login", async () => {
    await salvarUsuario(criarUsuario("carlos"));
    await salvarUsuario(criarUsuario("carlos123"));
    await salvarUsuario(criarUsuario("maria"));

    const resultado = await repository.listar({
      perfil: PerfilUsuario.OPERADOR,
      pagina: 1,
      limite: 10,
      login: `${prefixo}carlos`,
    });

    expect(resultado.total).toBe(2);
    expect(resultado.usuarios).toHaveLength(2);
    expect(resultado.usuarios.map((usuario) => usuario.login)).toEqual([
      `${prefixo}carlos`,
      `${prefixo}carlos123`,
    ]);
  });

  it("deve ignorar maiúsculas e minúsculas no filtro", async () => {
    await salvarUsuario(criarUsuario("carlos"));
    await salvarUsuario(criarUsuario("carlos123"));
    await salvarUsuario(criarUsuario("maria"));

    const resultado = await repository.listar({
      perfil: PerfilUsuario.OPERADOR,
      pagina: 1,
      limite: 10,
      login: `${prefixo}CaRlOs`,
    });

    expect(resultado.total).toBe(2);
    expect(resultado.usuarios[0]?.login).toBe(`${prefixo}carlos`);
  });

  it("deve ordenar e paginar os usuarios corretamente", async () => {
    await salvarUsuario(criarUsuario("operador3"));
    await salvarUsuario(criarUsuario("operador1"));
    await salvarUsuario(criarUsuario("operador5"));
    await salvarUsuario(criarUsuario("operador2"));
    await salvarUsuario(criarUsuario("operador4"));

    const resultado = await repository.listar({
      perfil: PerfilUsuario.OPERADOR,
      pagina: 2,
      limite: 2,
      login: prefixo,
    });

    expect(resultado.total).toBe(5);
    expect(resultado.usuarios).toHaveLength(2);

    expect(resultado.usuarios[0]?.login).toBe(`${prefixo}operador3`);

    expect(resultado.usuarios[1]?.login).toBe(`${prefixo}operador4`);
  });

  it("deve retornar uma página sem registros", async () => {
    await salvarUsuario(criarUsuario());

    const resultado = await repository.listar({
        perfil: PerfilUsuario.OPERADOR,
        pagina: 2,
        limite: 10,
        login: prefixo,
    });

    expect(resultado.total).toBe(1);
    expect(resultado.usuarios).toHaveLength(0);
});

  it("deve tratar caracteres especiais do login literalmente", async () => {
    await salvarUsuario(criarUsuario("operador_01"));
    await salvarUsuario(criarUsuario("operadorA01"));
    await salvarUsuario(criarUsuario("operador%01"));

    const resultadoUnderline = await repository.listar({
      perfil: PerfilUsuario.OPERADOR,
      pagina: 1,
      limite: 10,
      login: `${prefixo}operador_01`,
    });

    expect(resultadoUnderline.total).toBe(1);

    expect(resultadoUnderline.usuarios[0]?.login).toBe(`${prefixo}operador_01`);

    const resultadoPercentual = await repository.listar({
      perfil: PerfilUsuario.OPERADOR,
      pagina: 1,
      limite: 10,
      login: `${prefixo}operador%01`,
    });

    expect(resultadoPercentual.total).toBe(1);

    expect(resultadoPercentual.usuarios[0]?.login).toBe(
      `${prefixo}operador%01`,
    );
  });

  it("deve preservar os capos imutaveis na atualização", async ()=>{
    const usuario = criarUsuario()
    await salvarUsuario(usuario)

    usuario.atualizarDados(
        "jhonatha",
        "jhonatha@gmail.com"
    )

    await repository.atualizar(usuario)

    const encontrado = await repository.buscarPorId(usuario.id)

    expect(encontrado?.id).toBe(usuario.id)
    expect(encontrado?.login).toBe(usuario.login)
    expect(encontrado?.nome).toBe("jhonatha")
    expect(encontrado?.email).toBe("jhonatha@gmail.com")
    expect(encontrado?.perfil).toBe(PerfilUsuario.OPERADOR)
    expect(encontrado?.criadoEm.getTime()).toEqual(usuario.criadoEm.getTime())
    
  })
});
