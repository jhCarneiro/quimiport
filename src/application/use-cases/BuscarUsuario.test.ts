import { describe, expect, it } from "vitest";
import { Usuario, PerfilUsuario } from "../../domain/entities/Usuario";
import { InMemoryUsuarioRepository } from "../repositories/InMemoryUsuarioRepository";
import { BuscarUsuario } from "./BuscarUsuario";

describe("BuscarUsuario", () => {
  it("deve buscar um usuario pelo ID", async () => {
    const repository = new InMemoryUsuarioRepository();

    const usuario = new Usuario({
      nome: "Carlos Silva",
      email: "carlo@email.com",
      login: "carlos",
      senhaHash: "hash_exemplo",
      perfil: PerfilUsuario.OPERADOR,
    });

    await repository.salvar(usuario);

    const buscarUsuario = new BuscarUsuario(repository);
    const encontrado = await buscarUsuario.execute(usuario.id);

    expect(encontrado?.id).toBe(usuario.id);
    expect(encontrado?.nome).toBe(usuario.nome);
    expect(encontrado?.login).toBe(usuario.login);
  });

  it("deve retornar null quando o usuario nao existir", async () =>{

    const repository = new InMemoryUsuarioRepository()

    const buscarUsuario = new BuscarUsuario(repository)
    const encontrado = await buscarUsuario.execute("inexistente")
  })
});
