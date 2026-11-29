import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Response,
  Route,
  SuccessResponse,
  Tags,
} from '@tsoa/runtime';
import {
  ListarPagamentos,
  type PagamentoListado,
} from '../../../../application/pagamentos/listar-pagamentos';
import {
  ProcessarWebhookPagamento,
  type StatusWebhook,
} from '../../../../application/pagamentos/processar-webhook-pagamento';
import type { SituacaoPagamento } from '../../../../domain/situacao-pagamento';
import type { SituacaoVeiculo } from '../../../../domain/situacao-veiculo';
import type { RespostaDeErro } from '../middlewares/tratador-de-erros';
import { formatarCentavos } from '../preco-http';

export interface RespostaPagamentoListado {
  id: string;
  codigoPagamento: string;
  veiculoId: string;
  valor: string;
  situacao: SituacaoPagamento;
  criadoEm: Date;
  atualizadoEm: Date;
}

function criarRespostaListagem(
  pagamento: PagamentoListado,
): RespostaPagamentoListado {
  return {
    id: pagamento.identificador,
    codigoPagamento: pagamento.codigoPagamento,
    veiculoId: pagamento.veiculoId,
    valor: formatarCentavos(pagamento.valorCentavos),
    situacao: pagamento.situacao,
    criadoEm: pagamento.criadoEm,
    atualizadoEm: pagamento.atualizadoEm,
  };
}

export interface RequisicaoWebhookPagamento {
  codigoPagamento: string;
  status: StatusWebhook;
}

export interface RespostaWebhookPagamento {
  codigoPagamento: string;
  situacaoPagamento: SituacaoPagamento;
  situacaoVeiculo: SituacaoVeiculo;
  processadoEm: Date;
}

@Route('pagamentos')
@Tags('Pagamentos')
export class PagamentosController extends Controller {
  public constructor(
    private readonly processarWebhook: ProcessarWebhookPagamento,
    private readonly listarPagamentos: ListarPagamentos,
  ) {
    super();
  }

  @Get()
  @SuccessResponse(200, 'Pagamentos listados com sucesso')
  @Response<RespostaDeErro>(400, 'Requisicao invalida')
  @Response<RespostaDeErro>(422, 'Regra de negocio nao atendida')
  public async listar(
    @Query() veiculoId?: string,
    @Query() situacao?: SituacaoPagamento,
  ): Promise<RespostaPagamentoListado[]> {
    const pagamentos = await this.listarPagamentos.executar({
      veiculoId,
      situacao,
    });

    return pagamentos.map(criarRespostaListagem);
  }

  @Post('webhook')
  @SuccessResponse(200, 'Webhook de pagamento processado com sucesso')
  @Response<RespostaDeErro>(400, 'Requisicao invalida')
  @Response<RespostaDeErro>(404, 'Pagamento ou veiculo nao encontrado')
  @Response<RespostaDeErro>(422, 'Regra de negocio nao atendida')
  public async webhook(
    @Body() requisicao: RequisicaoWebhookPagamento,
  ): Promise<RespostaWebhookPagamento> {
    const resultado = await this.processarWebhook.executar({
      codigoPagamento: requisicao.codigoPagamento,
      status: requisicao.status,
    });

    return {
      codigoPagamento: resultado.codigoPagamento,
      situacaoPagamento: resultado.situacaoPagamento,
      situacaoVeiculo: resultado.situacaoVeiculo,
      processadoEm: resultado.processadoEm,
    };
  }
}
