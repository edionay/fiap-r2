import { describe, expect, it, vi } from 'vitest';
import { ErroAplicacao } from '../../../../src/application/erro-aplicacao';
import { ProcessarWebhookPagamento } from '../../../../src/application/pagamentos/processar-webhook-pagamento';
import type { Relogio } from '../../../../src/application/ports/relogio';
import type { RepositorioPagamentos } from '../../../../src/application/ports/repositorio-pagamentos';
import type { RepositorioVeiculos } from '../../../../src/application/ports/repositorio-veiculos';
import { AnoFabricacao } from '../../../../src/domain/ano-fabricacao';
import { CodigoPagamento } from '../../../../src/domain/codigo-pagamento';
import { IdentificadorVeiculo } from '../../../../src/domain/identificador-veiculo';
import { Pagamento } from '../../../../src/domain/pagamento';
import { Preco } from '../../../../src/domain/preco';
import { SituacaoPagamento } from '../../../../src/domain/situacao-pagamento';
import { SituacaoVeiculo } from '../../../../src/domain/situacao-veiculo';
import { Veiculo } from '../../../../src/domain/veiculo';

describe('ProcessarWebhookPagamento (Use Case)', () => {
  const agora = new Date('2026-02-01T10:00:00.000Z');
  const dataProcessamento = new Date('2026-02-01T10:15:00.000Z');
  const uuidVeiculo = 'c45b736b-d890-4c8d-9da3-02ef5fa5a109';
  const idVeiculo = IdentificadorVeiculo.criar(uuidVeiculo);
  const codigoStr = 'PAG-TX-123456';
  const codigoPagamento = CodigoPagamento.criar(codigoStr);

  function criarVeiculo(situacao: SituacaoVeiculo = SituacaoVeiculo.RESERVADO): Veiculo {
    return Veiculo.reconstruir({
      identificador: idVeiculo,
      marca: 'Honda',
      modelo: 'HR-V',
      anoFabricacao: AnoFabricacao.criar(2023, 2026),
      cor: 'Prata',
      precoAnunciado: Preco.criarEmCentavos(13000000),
      situacao,
      criadoEm: agora,
      atualizadoEm: agora,
    });
  }

  function criarPagamento(
    situacao: SituacaoPagamento = SituacaoPagamento.PENDENTE,
  ): Pagamento {
    return Pagamento.reconstruir({
      identificador: 'pag-uuid-1',
      codigoPagamento,
      veiculoId: idVeiculo,
      valor: Preco.criarEmCentavos(13000000),
      situacao,
      criadoEm: agora,
      atualizadoEm: agora,
    });
  }

  function criarCenario(
    pagamentoRetornado: Pagamento | null = criarPagamento(),
    veiculoRetornado: Veiculo | null = criarVeiculo(),
  ) {
    const repositorioPagamentos: RepositorioPagamentos = {
      salvar: vi.fn(),
      buscarPorCodigo: vi.fn().mockResolvedValue(pagamentoRetornado),
      atualizarComVeiculo: vi.fn().mockResolvedValue(undefined),
    };

    const repositorioVeiculos: RepositorioVeiculos = {
      cadastrar: vi.fn(),
      buscarPorIdentificador: vi.fn().mockResolvedValue(veiculoRetornado),
      editar: vi.fn(),
    };

    const relogio: Relogio = {
      agora: vi.fn().mockReturnValue(agora),
    };

    const useCase = new ProcessarWebhookPagamento(
      repositorioPagamentos,
      repositorioVeiculos,
      relogio,
    );

    return {
      useCase,
      repositorioPagamentos,
      repositorioVeiculos,
      relogio,
    };
  }

  it('deve processar pagamento com status efetuado, confirmando pagamento e vendendo veiculo', async () => {
    const { useCase, repositorioPagamentos } = criarCenario();

    const resultado = await useCase.executar({
      codigoPagamento: codigoStr,
      status: 'efetuado',
      processadoEm: dataProcessamento,
    });

    expect(repositorioPagamentos.buscarPorCodigo).toHaveBeenCalledWith(
      codigoPagamento,
    );
    expect(repositorioPagamentos.atualizarComVeiculo).toHaveBeenCalledOnce();

    expect(resultado).toEqual({
      codigoPagamento: codigoStr,
      situacaoPagamento: SituacaoPagamento.EFETUADO,
      situacaoVeiculo: SituacaoVeiculo.VENDIDO,
      processadoEm: dataProcessamento,
    });
  });

  it('deve processar pagamento com status cancelado, cancelando pagamento e liberando veiculo para DISPONIVEL', async () => {
    const { useCase, repositorioPagamentos } = criarCenario();

    const resultado = await useCase.executar({
      codigoPagamento: codigoStr,
      status: 'cancelado',
      processadoEm: dataProcessamento,
    });

    expect(repositorioPagamentos.atualizarComVeiculo).toHaveBeenCalledOnce();

    expect(resultado).toEqual({
      codigoPagamento: codigoStr,
      situacaoPagamento: SituacaoPagamento.CANCELADO,
      situacaoVeiculo: SituacaoVeiculo.DISPONIVEL,
      processadoEm: dataProcessamento,
    });
  });

  it('deve lancar ErroAplicacao para status desconhecido', async () => {
    const { useCase, repositorioPagamentos } = criarCenario();

    await expect(
      useCase.executar({
        codigoPagamento: codigoStr,
        status: 'pendente_analise',
      }),
    ).rejects.toThrowError(ErroAplicacao);

    expect(repositorioPagamentos.atualizarComVeiculo).not.toHaveBeenCalled();
  });

  it('deve lancar ErroAplicacao se o pagamento nao for encontrado', async () => {
    const { useCase, repositorioPagamentos } = criarCenario(null);

    await expect(
      useCase.executar({
        codigoPagamento: codigoStr,
        status: 'efetuado',
      }),
    ).rejects.toThrowError(ErroAplicacao);

    expect(repositorioPagamentos.atualizarComVeiculo).not.toHaveBeenCalled();
  });

  it('deve lancar ErroAplicacao se o veiculo vinculado nao for encontrado', async () => {
    const { useCase, repositorioPagamentos } = criarCenario(criarPagamento(), null);

    await expect(
      useCase.executar({
        codigoPagamento: codigoStr,
        status: 'efetuado',
      }),
    ).rejects.toThrowError(ErroAplicacao);

    expect(repositorioPagamentos.atualizarComVeiculo).not.toHaveBeenCalled();
  });


  it('deve falhar se o pagamento ja foi confirmado anteriormente', async () => {
    const pagamentoEfetuado = criarPagamento(SituacaoPagamento.EFETUADO);
    const { useCase, repositorioPagamentos } = criarCenario(pagamentoEfetuado);

    await expect(
      useCase.executar({
        codigoPagamento: codigoStr,
        status: 'efetuado',
      }),
    ).rejects.toThrowError(
      'Apenas pagamentos com situacao pendente podem ser confirmados.',
    );

    expect(repositorioPagamentos.atualizarComVeiculo).not.toHaveBeenCalled();
  });
});
