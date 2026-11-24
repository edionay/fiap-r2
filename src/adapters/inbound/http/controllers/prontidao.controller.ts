import {
  Controller,
  Get,
  Response,
  Route,
  SuccessResponse,
  Tags,
} from '@tsoa/runtime';
import { ObterEstadoDeProntidao } from '../../../../application/saude/obter-estado-de-prontidao';

export interface RespostaProntidao {
  status: 'ready' | 'not_ready';
}

@Route('ready')
@Tags('Saúde')
export class ProntidaoController extends Controller {
  public constructor(
    private readonly obterEstadoDeProntidao: ObterEstadoDeProntidao,
  ) {
    super();
  }

  @Get()
  @SuccessResponse(200, 'Pronto para receber requisicoes')
  @Response<RespostaProntidao>(
    503,
    'Servico indisponivel ou dependencias indisponiveis',
  )
  public async obterProntidao(): Promise<RespostaProntidao> {
    const estado = await this.obterEstadoDeProntidao.executar();

    if (estado.status === 'not_ready') {
      this.setStatus(503);
    }

    return estado;
  }
}
