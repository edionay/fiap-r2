import { IdentificadorVeiculo } from '../../domain/identificador-veiculo';
import type { Pagamento } from '../../domain/pagamento';
import type { SituacaoPagamento } from '../../domain/situacao-pagamento';
import type {
  ConsultaPagamentos,
  FiltroPagamentos,
} from '../ports/consulta-pagamentos';

export interface EntradaListarPagamentos {
  veiculoId?: string | undefined;
  situacao?: SituacaoPagamento | undefined;
}

export interface PagamentoListado {
  identificador: string;
  codigoPagamento: string;
  veiculoId: string;
  valorCentavos: number;
  situacao: SituacaoPagamento;
  criadoEm: Date;
  atualizadoEm: Date;
}

function criarResultado(pagamento: Pagamento): PagamentoListado {
  return {
    identificador: pagamento.identificador,
    codigoPagamento: pagamento.codigoPagamento.valor,
    veiculoId: pagamento.veiculoId.valor,
    valorCentavos: pagamento.valor.centavos,
    situacao: pagamento.situacao,
    criadoEm: pagamento.criadoEm,
    atualizadoEm: pagamento.atualizadoEm,
  };
}

export class ListarPagamentos {
  public constructor(private readonly consultaPagamentos: ConsultaPagamentos) {}

  public async executar(
    entrada: EntradaListarPagamentos = {},
  ): Promise<PagamentoListado[]> {
    const filtro: FiltroPagamentos = {
      veiculoId:
        entrada.veiculoId !== undefined
          ? IdentificadorVeiculo.criar(entrada.veiculoId)
          : undefined,
      situacao: entrada.situacao,
    };

    const pagamentos = await this.consultaPagamentos.listar(filtro);

    return pagamentos.map(criarResultado);
  }
}
