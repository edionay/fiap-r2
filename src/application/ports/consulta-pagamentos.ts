import type { IdentificadorVeiculo } from '../../domain/identificador-veiculo';
import type { Pagamento } from '../../domain/pagamento';
import type { SituacaoPagamento } from '../../domain/situacao-pagamento';

export interface FiltroPagamentos {
  veiculoId?: IdentificadorVeiculo | undefined;
  situacao?: SituacaoPagamento | undefined;
}

export interface ConsultaPagamentos {
  listar(filtro: FiltroPagamentos): Promise<Pagamento[]>;
}
