import { CodigoPagamento } from '../../domain/codigo-pagamento';
import type { SituacaoPagamento } from '../../domain/situacao-pagamento';
import type { SituacaoVeiculo } from '../../domain/situacao-veiculo';
import { ErroAplicacao } from '../erro-aplicacao';
import type { Relogio } from '../ports/relogio';
import type { RepositorioPagamentos } from '../ports/repositorio-pagamentos';
import type { RepositorioVeiculos } from '../ports/repositorio-veiculos';

export type StatusWebhook = 'efetuado' | 'cancelado';

export interface DadosProcessamentoWebhook {
  codigoPagamento: string;
  status: string;
  processadoEm?: Date | undefined;
}

export interface ResultadoProcessamentoWebhook {
  codigoPagamento: string;
  situacaoPagamento: SituacaoPagamento;
  situacaoVeiculo: SituacaoVeiculo;
  processadoEm: Date;
}

export class ProcessarWebhookPagamento {
  public constructor(
    private readonly repositorioPagamentos: RepositorioPagamentos,
    private readonly repositorioVeiculos: RepositorioVeiculos,
    private readonly relogio: Relogio,
  ) {}

  public async executar(
    dados: DadosProcessamentoWebhook,
  ): Promise<ResultadoProcessamentoWebhook> {
    const statusNormalizado = dados.status.trim().toLowerCase();

    if (statusNormalizado !== 'efetuado' && statusNormalizado !== 'cancelado') {
      throw new ErroAplicacao(
        'STATUS_PAGAMENTO_INVALIDO',
        'O status do pagamento informado deve ser "efetuado" ou "cancelado".',
      );
    }

    const codigo = CodigoPagamento.criar(dados.codigoPagamento);
    const pagamento = await this.repositorioPagamentos.buscarPorCodigo(codigo);

    if (pagamento === null) {
      throw new ErroAplicacao(
        'PAGAMENTO_NAO_ENCONTRADO',
        'O pagamento informado nao foi encontrado.',
      );
    }

    const veiculo = await this.repositorioVeiculos.buscarPorIdentificador(
      pagamento.veiculoId,
    );

    if (veiculo === null) {
      throw new ErroAplicacao(
        'VEICULO_NAO_ENCONTRADO',
        'O veiculo vinculado a este pagamento nao foi encontrado.',
      );
    }

    const dataProcessamento = dados.processadoEm ?? this.relogio.agora();

    let pagamentoAtualizado;
    let veiculoAtualizado;

    if (statusNormalizado === 'efetuado') {
      pagamentoAtualizado = pagamento.confirmar(dataProcessamento);
      veiculoAtualizado = veiculo.vender(dataProcessamento);
    } else {
      pagamentoAtualizado = pagamento.cancelar(dataProcessamento);
      veiculoAtualizado = veiculo.cancelarReserva(dataProcessamento);
    }

    await this.repositorioPagamentos.atualizarComVeiculo(
      pagamentoAtualizado,
      veiculoAtualizado,
    );

    return {
      codigoPagamento: pagamentoAtualizado.codigoPagamento.valor,
      situacaoPagamento: pagamentoAtualizado.situacao,
      situacaoVeiculo: veiculoAtualizado.situacao,
      processadoEm: dataProcessamento,
    };
  }
}
