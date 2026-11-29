import {
  Controller,
  Get,
  Query,
  Response,
  Route,
  SuccessResponse,
  Tags,
} from '@tsoa/runtime';
import {
  ListarVeiculos,
  type VeiculoListado,
} from '../../../../application/veiculos/listar-veiculos';
import type { SituacaoVeiculo } from '../../../../domain/situacao-veiculo';
import type { RespostaDeErro } from '../middlewares/tratador-de-erros';
import { formatarCentavos } from '../preco-http';

export interface RespostaVeiculoListado {
  id: string;
  marca: string;
  modelo: string;
  anoFabricacao: number;
  cor: string;
  precoAnunciado: string;
  situacao: SituacaoVeiculo;
  criadoEm: Date;
  atualizadoEm: Date;
}

function criarResposta(veiculo: VeiculoListado): RespostaVeiculoListado {
  return {
    id: veiculo.identificador,
    marca: veiculo.marca,
    modelo: veiculo.modelo,
    anoFabricacao: veiculo.anoFabricacao,
    cor: veiculo.cor,
    precoAnunciado: formatarCentavos(veiculo.precoAnunciadoCentavos),
    situacao: veiculo.situacao,
    criadoEm: veiculo.criadoEm,
    atualizadoEm: veiculo.atualizadoEm,
  };
}

@Route('veiculos')
@Tags('Veiculos')
export class ConsultasVeiculosController extends Controller {
  public constructor(private readonly listarVeiculos: ListarVeiculos) {
    super();
  }

  /**
   * Lista veículos cadastrados ordenados pelo menor preço.
   * Quando `situacao` não é informada, retorna veículos de todas as situações.
   * @summary Listar veículos
   */
  @Get()
  @SuccessResponse(200, 'Veiculos listados com sucesso')
  @Response<RespostaDeErro>(400, 'Requisicao invalida')
  public async listar(
    @Query() situacao?: SituacaoVeiculo,
  ): Promise<RespostaVeiculoListado[]> {
    const veiculos = await this.listarVeiculos.executar(situacao);

    return veiculos.map(criarResposta);
  }
}
