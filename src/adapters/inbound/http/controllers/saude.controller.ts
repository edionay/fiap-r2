import { Controller, Get, Route, SuccessResponse, Tags } from '@tsoa/runtime';

export interface RespostaSaude {
  status: string;
}

@Route('health')
@Tags('Saúde')
export class SaudeController extends Controller {
  @Get()
  @SuccessResponse(200, 'Saudável')
  public obterSaude(): RespostaSaude {
    return { status: 'ok' };
  }
}
