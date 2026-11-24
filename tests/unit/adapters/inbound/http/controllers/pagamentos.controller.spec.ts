import { describe, expect, it, vi } from 'vitest';
import { PagamentosController } from '../../../../../../src/adapters/inbound/http/controllers/pagamentos.controller';
import type { ProcessarWebhookPagamento } from '../../../../../../src/application/pagamentos/processar-webhook-pagamento';
import { SituacaoPagamento } from '../../../../../../src/domain/situacao-pagamento';
import { SituacaoVeiculo } from '../../../../../../src/domain/situacao-veiculo';

describe('PagamentosController (Inbound HTTP Controller)', () => {
  const agora = new Date('2026-02-01T15:00:00.000Z');

  it('deve processar webhook de pagamento efetuado e retornar status atualizado', async () => {
    const mockProcessarWebhook = {
      executar: vi.fn().mockResolvedValue({
        codigoPagamento: 'PAY-12345678',
        situacaoPagamento: SituacaoPagamento.EFETUADO,
        situacaoVeiculo: SituacaoVeiculo.VENDIDO,
        processadoEm: agora,
      }),
    } as unknown as ProcessarWebhookPagamento;

    const controller = new PagamentosController(mockProcessarWebhook);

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

    const controller = new PagamentosController(mockProcessarWebhook);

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
});
