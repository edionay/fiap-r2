import type { IdentificadorVeiculo } from '../../domain/identificador-veiculo';
import type { Veiculo } from '../../domain/veiculo';

export interface RepositorioVeiculos {
  cadastrar(veiculo: Veiculo): Promise<void>;
  buscarPorIdentificador(
    identificador: IdentificadorVeiculo,
  ): Promise<Veiculo | null>;
  editar(veiculo: Veiculo): Promise<void>;
}
