import type { CodigoPagamento } from '../../domain/codigo-pagamento';
import type { Pagamento } from '../../domain/pagamento';
import type { Veiculo } from '../../domain/veiculo';

export interface RepositorioPagamentos {
  salvar(pagamento: Pagamento): Promise<void>;
  buscarPorCodigo(codigo: CodigoPagamento): Promise<Pagamento | null>;
  atualizarComVeiculo(pagamento: Pagamento, veiculo: Veiculo): Promise<void>;
}
