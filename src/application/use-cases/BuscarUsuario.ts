import { Usuario } from "../../domain/entities/Usuario";
import { UsuarioRepository } from "../repositories/UsuarioRepository";

export class BuscarUsuario{
    constructor(
        private readonly repository: UsuarioRepository
    ){}

    async execute(id: string): Promise<Usuario | null>{
        return this.repository.buscarPorId(id)
    }
}