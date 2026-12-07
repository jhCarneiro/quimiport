import { describe, it, expect } from "vitest";
import { Usuario, PerfilUsuario } from "./Usuario"

describe("Usuario", () => {
  const dadosValidos = {
    nome: "Carlos Silva",
    email: "carlos@email.com",
    login: "carlos",
    senhaHash: "hash-exemplo",
    perfil: PerfilUsuario.OPERADOR,
  };

  it("deve criar um usuario com dados validos", () => {
    const usuario = new Usuario(dadosValidos);

    expect(usuario.nome).toBe("Carlos Silva");
    expect(usuario.email).toBe("carlos@email.com");
    expect(usuario.login).toBe("carlos");
    expect(usuario.senhaHash).toBe("hash-exemplo");
    expect(usuario.perfil).toBe(PerfilUsuario.OPERADOR);
  });
  it("deve gerar um ID automaticamente", () => {
    const usuario = new Usuario(dadosValidos);

    expect(usuario.id).toBeDefined();
    expect(usuario.id).toHaveLength(36);
  });
  it("deve gerar IDs diferentes pra usuarios distintos", () => {
    const usuario = new Usuario(dadosValidos);
    const usuario2 = new Usuario(dadosValidos);

    expect(usuario.id).not.toBe(usuario2.id);
  });
  it("deve inicializar as datas automaticamente", () => {
    const usuario = new Usuario(dadosValidos);

    expect(usuario.criadoEm).toBeInstanceOf(Date);
    expect(usuario.atualizadoEm).toBeInstanceOf(Date);

    expect(usuario.criadoEm.getTime()).toBe(usuario.atualizadoEm.getTime());
  });
  it("não deve criar um usuario sem nome", () => {
    expect(
      () =>
        new Usuario({
          ...dadosValidos,
          nome: "",
        }),
    ).toThrow("O nome é obrigatório");
  });
  it("nao deve criar um usuario sem e-mail", () => {
    expect(
      () =>
        new Usuario({
          ...dadosValidos,
          email: "",
        }),
    ).toThrow("O e-mail é obrigatório");
  });
  it("nao deve criar um usuario sem login", () => {
    expect(
      () =>
        new Usuario({
          ...dadosValidos,
          login: "",
        }),
    ).toThrow("O login é obrigatório");
  });
  it("nao deve criar um usuario sem hash de senha", () => {
    expect(
      () =>
        new Usuario({
          ...dadosValidos,
          senhaHash: "",
        }),
    ).toThrow("O hash da senha é obrigatório");
  });
  it("nao deve criar um usuario com perfil invalido", () => {
    expect(
      () =>
        new Usuario({
          ...dadosValidos,
          perfil: "INVALIDO" as PerfilUsuario,
        }),
    ).toThrow("Perfil de usuário inválido");
  });
  it("deve atualizar o nome e o e-mail", () => {
    const usuario = new Usuario(dadosValidos);

    usuario.atualizarDados("Carlos Oliveira", "novo@email.com");

    expect(usuario.nome).toBe("Carlos Oliveira");
    expect(usuario.email).toBe("novo@email.com");
  });
  it("deve atualizar o hash da senha", () => {
    const usuario = new Usuario(dadosValidos);

    usuario.atualizarSenha("novaSenha");

    expect(usuario.senhaHash).toBe("novaSenha");
  });
  it("não deve atualizar o nome para um valor vazio", () => {
    const usuario = new Usuario(dadosValidos);

    expect(() => usuario.atualizarDados("", "novo@email.com")).toThrow(
      "O nome é obrigatório.",
    );

    expect(usuario.nome).toBe(dadosValidos.nome);
    expect(usuario.email).toBe(dadosValidos.email);
  });
  it("não deve atualizar a senha para um valor vazio", () => {
    const usuario = new Usuario(dadosValidos);

    expect(() => usuario.atualizarSenha("")).toThrow(
      "O hash da senha é obrigatório.",
    );

    expect(usuario.senhaHash).toBe(dadosValidos.senhaHash);
  });
  it("deve preservar o ID e as datas informadas",()=>{
    const data = new Date("2026-01-01T10:00:00Z")

    const usuario = new Usuario({
        ...dadosValidos,
        id:"usuario-123",
        criadoEm: data,
        atualizadoEm: data
    });

    expect(usuario.id).toBe("usuario-123")
    expect(usuario.criadoEm).toEqual(data)
    expect(usuario.atualizadoEm).toEqual(data)
  })
  it("deve alterar a data de atualizaçõ ao modificar os dados",()=>{
    const dataAntiga = new Date("2026-01-01T10:00:00Z")

    const usuario = new Usuario({
        ...dadosValidos,
        criadoEm: dataAntiga,
        atualizadoEm:dataAntiga
    });

    usuario.atualizarDados(
        "Nova Nome",
        "novo@email.com"
    )

    expect(usuario.atualizadoEm.getTime()).toBeGreaterThan(dataAntiga.getTime())

    expect(usuario.criadoEm).toEqual(dataAntiga)
  })
  it("rejeitar nomes contendo apenas espaço",()=>{
    expect(()=> new Usuario({
        ...dadosValidos,
        nome:"     "
    })).toThrow("O nome é obrigatório.")
  })
  it("nao deve permitir alteração externa da data pelo getter",()=>{
    const usuario = new Usuario(dadosValidos)

    const dataOriginal = usuario.criadoEm.getTime()

    const data = usuario.criadoEm

    data.setFullYear(2000)

    expect(usuario.criadoEm.getTime()).toBe(dataOriginal)
  })
  it("nao deve permitir alteração externa da data recebida",()=>{
    const data = new Date("2026-01-01T10:00:00Z")

    const usuario = new Usuario({
        ...dadosValidos,
        criadoEm: data
    })

    const dataOrigial = data.getTime();

    data.setFullYear(2000)

    expect(usuario.criadoEm.getTime()).toBe(dataOrigial)
  })
});
