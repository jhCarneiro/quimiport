import { UsuarioRepository, FiltrosUsuario, ResultadoPaginadoUsuarios } from "../repositories/UsuarioRepository"

export class ListarUsuarios{
    constructor(
        private readonly repository : UsuarioRepository
    ){}

    async execute(filtros: FiltrosUsuario): Promise<ResultadoPaginadoUsuarios>{
        return await this.repository.listar(filtros)
    }
}