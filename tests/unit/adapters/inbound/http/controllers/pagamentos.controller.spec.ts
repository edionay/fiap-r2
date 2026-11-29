import { describe, expect, it, vi } from 'vitest';
import { PagamentosController } from '../../../../../../src/adapters/inbound/http/controllers/pagamentos.controller';
import type { ListarPagamentos } from '../../../../../../src/application/pagamentos/listar-pagamentos';
import type { ProcessarWebhookPagamento } from '../../../../../../src/application/pagamentos/processar-webhook-pagamento';
import { SituacaoPagamento } from '../../../../../../src/domain/situacao-pagamento';
import { SituacaoVeiculo } from '../../../../../../src/domain/situacao-veiculo';

describe('PagamentosController (Inbound HTTP Controller)', () => {
  const agora = new Date('2026-02-01T15:00:00.000Z');
  const mockListarPagamentosVazio = {
    executar: vi.fn().mockResolvedValue([]),
  } as unknown as ListarPagamentos;

  it('deve processar webhook de pagamento efetuado e retornar status atualizado', async () => {
    const mockProcessarWebhook = {
      executar: vi.fn().mockResolvedValue({
        codigoPagamento: 'PAY-12345678',
        situacaoPagamento: SituacaoPagamento.EFETUADO,
        situacaoVeiculo: SituacaoVeiculo.VENDIDO,
        processadoEm: agora,
      }),
    } as unknown as ProcessarWebhookPagamento;

    const controller = new PagamentosController(
      mockProcessarWebhook,
      mockListarPagamentosVazio,
    );

    const resposta = await controller.webhook({
      codigoPagamento: 'PAY-12345678',
      status: 'efetuado',
    });

    expect(mockProcessarWebhook.executar).toHaveBeenCalledWith({
      codigoPagamento: 'PAY-12345678',
      status: 'efetuado',
    });
    expect(resposta).toEqual({
      codigoPagamento: 'PAY-12345678',
      situacaoPagamento: SituacaoPagamento.EFETUADO,
      situacaoVeiculo: SituacaoVeiculo.VENDIDO,
      processadoEm: agora,
    });
  });

  it('deve processar webhook de pagamento cancelado e retornar status atualizado', async () => {
    const mockProcessarWebhook = {
      executar: vi.fn().mockResolvedValue({
        codigoPagamento: 'PAY-98765432',
        situacaoPagamento: SituacaoPagamento.CANCELADO,
        situacaoVeiculo: SituacaoVeiculo.DISPONIVEL,
        processadoEm: agora,
      }),
    } as unknown as ProcessarWebhookPagamento;

    const controller = new PagamentosController(
      mockProcessarWebhook,
      mockListarPagamentosVazio,
    );

    const resposta = await controller.webhook({
      codigoPagamento: 'PAY-98765432',
      status: 'cancelado',
    });

    expect(mockProcessarWebhook.executar).toHaveBeenCalledWith({
      codigoPagamento: 'PAY-98765432',
      status: 'cancelado',
    });
    expect(resposta).toEqual({
      codigoPagamento: 'PAY-98765432',
      situacaoPagamento: SituacaoPagamento.CANCELADO,
      situacaoVeiculo: SituacaoVeiculo.DISPONIVEL,
      processadoEm: agora,
    });
  });

  it('deve listar pagamentos formatando valor em reais', async () => {
    const veiculoId = 'c45b736b-d890-4c8d-9da3-02ef5fa5a109';
    const mockListarPagamentos = {
      executar: vi.fn().mockResolvedValue([
        {
          identificador: 'pag-001',
          codigoPagamento: 'PAY-11111111',
          veiculoId,
          valorCentavos: 9500050,
          situacao: SituacaoPagamento.PENDENTE,
          criadoEm: agora,
          atualizadoEm: agora,
        },
      ]),
    } as unknown as ListarPagamentos;

    const controller = new PagamentosController(
      {} as ProcessarWebhookPagamento,
      mockListarPagamentos,
    );

    const resposta = await controller.listar(
      veiculoId,
      SituacaoPagamento.PENDENTE,
    );

    expect(mockListarPagamentos.executar).toHaveBeenCalledWith({
      veiculoId,
      situacao: SituacaoPagamento.PENDENTE,
    });
    expect(resposta).toEqual([
      {
        id: 'pag-001',
        codigoPagamento: 'PAY-11111111',
        veiculoId,
        valor: '95000.50',
        situacao: SituacaoPagamento.PENDENTE,
        criadoEm: agora,
        atualizadoEm: agora,
      },
    ]);
  });
});
