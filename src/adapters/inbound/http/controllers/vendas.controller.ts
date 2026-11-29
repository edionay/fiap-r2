import {
  Body,
  Controller,
  Path,
  Post,
  Response,
  Route,
  SuccessResponse,
  Tags,
} from '@tsoa/runtime';
import {
  RegistrarVenda,
  type ResultadoRegistrarVenda,
} from '../../../../application/vendas/registrar-venda';
import type { SituacaoVeiculo } from '../../../../domain/situacao-veiculo';
import type { RespostaDeErro } from '../middlewares/tratador-de-erros';

export interface RequisicaoRegistroVenda {
  cpfComprador: string;
  vendidoEm?: Date;
}

export interface RespostaVendaRegistrada {
  id: string;
  veiculoId: string;
  cpfComprador: string;
  codigoPagamento: string;
  situacaoVeiculo: SituacaoVeiculo;
  vendidoEm: Date;
}

function criarResposta(
  resultado: ResultadoRegistrarVenda,
): RespostaVendaRegistrada {
  return {
    id: resultado.identificador,
    veiculoId: resultado.veiculoId,
    cpfComprador: resultado.cpfComprador,
    codigoPagamento: resultado.codigoPagamento,
    situacaoVeiculo: resultado.situacaoVeiculo,
    vendidoEm: resultado.vendidoEm,
  };
}

@Route('veiculos')
@Tags('Vendas')
export class VendasController extends Controller {
  public constructor(private readonly registrarVenda: RegistrarVenda) {
    super();
  }

  /**
   * Reserva um veículo disponível para compra (passo inicial do fluxo de venda).
   * Gera um pagamento pendente e retorna o `codigoPagamento`, que deve ser confirmado
   * no webhook (`POST /pagamentos/webhook`) para concluir a venda.
   * @summary Reservar veículo (iniciar venda)
   */
  @Post('{veiculoId}/reservas')
  @SuccessResponse(201, 'Reserva registrada com sucesso')
  @Response<RespostaDeErro>(400, 'Requisicao invalida')
  @Response<RespostaDeErro>(404, 'Veiculo nao encontrado')
  @Response<RespostaDeErro>(409, 'Veiculo ja reservado ou vendido')
  @Response<RespostaDeErro>(422, 'Regra de negocio nao atendida')
  public async registrar(
    @Path() veiculoId: string,
    @Body() requisicao: RequisicaoRegistroVenda,
  ): Promise<RespostaVendaRegistrada> {
    const resultado = await this.registrarVenda.executar({
      veiculoId,
      cpfComprador: requisicao.cpfComprador,
      vendidoEm: requisicao.vendidoEm,
    });

    this.setStatus(201);
    return criarResposta(resultado);
  }
}
