import {
  Body,
  Controller,
  Post,
  Response,
  Route,
  SuccessResponse,
  Tags,
} from '@tsoa/runtime';
import {
  ProcessarWebhookPagamento,
  type StatusWebhook,
} from '../../../../application/pagamentos/processar-webhook-pagamento';
import type { SituacaoPagamento } from '../../../../domain/situacao-pagamento';
import type { SituacaoVeiculo } from '../../../../domain/situacao-veiculo';
import type { RespostaDeErro } from '../middlewares/tratador-de-erros';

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
  ) {
    super();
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
