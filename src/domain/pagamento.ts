import type { CodigoPagamento } from './codigo-pagamento';
import { ErroDominio } from './erro-dominio';
import type { IdentificadorVeiculo } from './identificador-veiculo';
import type { Preco } from './preco';
import { SituacaoPagamento } from './situacao-pagamento';

export interface DadosCriacaoPagamento {
  identificador: string;
  codigoPagamento: CodigoPagamento;
  veiculoId: IdentificadorVeiculo;
  valor: Preco;
  criadoEm: Date;
}

export interface DadosReconstrucaoPagamento {
  identificador: string;
  codigoPagamento: CodigoPagamento;
  veiculoId: IdentificadorVeiculo;
  valor: Preco;
  situacao: SituacaoPagamento;
  criadoEm: Date;
  atualizadoEm: Date;
}

function copiarDataValida(
  data: Date,
  codigoErro: string,
  mensagemErro: string,
): Date {
  if (Number.isNaN(data.getTime())) {
    throw new ErroDominio(codigoErro, mensagemErro);
  }

  return new Date(data.getTime());
}

export class Pagamento {
  private readonly criadoEmInterno: Date;
  private readonly atualizadoEmInterno: Date;

  private constructor(
    public readonly identificador: string,
    public readonly codigoPagamento: CodigoPagamento,
    public readonly veiculoId: IdentificadorVeiculo,
    public readonly valor: Preco,
    public readonly situacao: SituacaoPagamento,
    criadoEm: Date,
    atualizadoEm: Date,
  ) {
    this.criadoEmInterno = new Date(criadoEm.getTime());
    this.atualizadoEmInterno = new Date(atualizadoEm.getTime());
  }

  public static criar(dados: DadosCriacaoPagamento): Pagamento {
    const criadoEm = copiarDataValida(
      dados.criadoEm,
      'DATA_CRIACAO_INVALIDA',
      'A data de criacao do pagamento deve ser valida.',
    );

    return new Pagamento(
      dados.identificador,
      dados.codigoPagamento,
      dados.veiculoId,
      dados.valor,
      SituacaoPagamento.PENDENTE,
      criadoEm,
      criadoEm,
    );
  }

  public static reconstruir(dados: DadosReconstrucaoPagamento): Pagamento {
    const criadoEm = copiarDataValida(
      dados.criadoEm,
      'DATA_CRIACAO_INVALIDA',
      'A data de criacao do pagamento deve ser valida.',
    );
    const atualizadoEm = copiarDataValida(
      dados.atualizadoEm,
      'DATA_ATUALIZACAO_INVALIDA',
      'A data de atualizacao do pagamento deve ser valida.',
    );

    return new Pagamento(
      dados.identificador,
      dados.codigoPagamento,
      dados.veiculoId,
      dados.valor,
      dados.situacao,
      criadoEm,
      atualizadoEm,
    );
  }

  public confirmar(atualizadoEm: Date): Pagamento {
    if (this.situacao !== SituacaoPagamento.PENDENTE) {
      throw new ErroDominio(
        'PAGAMENTO_NAO_ESTA_PENDENTE',
        'Apenas pagamentos com situacao pendente podem ser confirmados.',
      );
    }

    const dataAtualizacao = copiarDataValida(
      atualizadoEm,
      'DATA_ATUALIZACAO_INVALIDA',
      'A data de atualizacao do pagamento deve ser valida.',
    );

    return new Pagamento(
      this.identificador,
      this.codigoPagamento,
      this.veiculoId,
      this.valor,
      SituacaoPagamento.EFETUADO,
      this.criadoEmInterno,
      dataAtualizacao,
    );
  }

  public cancelar(atualizadoEm: Date): Pagamento {
    if (this.situacao !== SituacaoPagamento.PENDENTE) {
      throw new ErroDominio(
        'PAGAMENTO_NAO_ESTA_PENDENTE',
        'Apenas pagamentos com situacao pendente podem ser cancelados.',
      );
    }

    const dataAtualizacao = copiarDataValida(
      atualizadoEm,
      'DATA_ATUALIZACAO_INVALIDA',
      'A data de atualizacao do pagamento deve ser valida.',
    );

    return new Pagamento(
      this.identificador,
      this.codigoPagamento,
      this.veiculoId,
      this.valor,
      SituacaoPagamento.CANCELADO,
      this.criadoEmInterno,
      dataAtualizacao,
    );
  }

  public get criadoEm(): Date {
    return new Date(this.criadoEmInterno.getTime());
  }

  public get atualizadoEm(): Date {
    return new Date(this.atualizadoEmInterno.getTime());
  }
}
