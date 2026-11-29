import { describe, expect, it, vi } from 'vitest';
import { VendasController } from '../../../../../../src/adapters/inbound/http/controllers/vendas.controller';
import type { RegistrarVenda } from '../../../../../../src/application/vendas/registrar-venda';
import { SituacaoVeiculo } from '../../../../../../src/domain/situacao-veiculo';

describe('VendasController (Inbound HTTP Controller)', () => {
  const dataVenda = new Date('2026-02-05T15:00:00.000Z');
  const uuidVeiculo = 'c45b736b-d890-4c8d-9da3-02ef5fa5a109';
  const cpfComprador = '52998224725';
  const codigoPagamento = 'f9172bf1-9121-4fa3-911e-ec950b659999';

  it('deve registrar venda, definir status 201 e retornar os dados formatados', async () => {
    const mockRegistrarVenda = {
      executar: vi.fn().mockResolvedValue({
        identificador: 'venda-uuid-001',
        veiculoId: uuidVeiculo,
        cpfComprador,
        codigoPagamento,
        situacaoVeiculo: SituacaoVeiculo.RESERVADO,
        vendidoEm: dataVenda,
      }),
    } as unknown as RegistrarVenda;

    const controller = new VendasController(mockRegistrarVenda);
    const spySetStatus = vi.spyOn(controller, 'setStatus');

    const resposta = await controller.registrar(uuidVeiculo, {
      cpfComprador,
      vendidoEm: dataVenda,
    });

    expect(mockRegistrarVenda.executar).toHaveBeenCalledWith({
      veiculoId: uuidVeiculo,
      cpfComprador,
      vendidoEm: dataVenda,
    });
    expect(spySetStatus).toHaveBeenCalledWith(201);
    expect(resposta).toEqual({
      id: 'venda-uuid-001',
      veiculoId: uuidVeiculo,
      cpfComprador,
      codigoPagamento,
      situacaoVeiculo: SituacaoVeiculo.RESERVADO,
      vendidoEm: dataVenda,
    });
  });
});
