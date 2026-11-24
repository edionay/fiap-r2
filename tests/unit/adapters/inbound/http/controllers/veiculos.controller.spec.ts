import { describe, expect, it, vi } from 'vitest';
import { VeiculosController } from '../../../../../../src/adapters/inbound/http/controllers/veiculos.controller';
import type { CadastrarVeiculo } from '../../../../../../src/application/veiculos/cadastrar-veiculo';
import { SituacaoVeiculo } from '../../../../../../src/domain/situacao-veiculo';

describe('VeiculosController (Inbound HTTP Controller)', () => {
  const agora = new Date('2026-02-01T10:00:00.000Z');
  const uuid = 'c45b736b-d890-4c8d-9da3-02ef5fa5a109';

  it('deve converter preco decimal, cadastrar veiculo e retornar resposta com status 201', async () => {
    const mockCadastrarVeiculo = {
      executar: vi.fn().mockResolvedValue({
        identificador: uuid,
        marca: 'Toyota',
        modelo: 'Corolla',
        anoFabricacao: 2024,
        cor: 'Preto',
        precoAnunciadoCentavos: 8500050,
        situacao: SituacaoVeiculo.DISPONIVEL,
        criadoEm: agora,
        atualizadoEm: agora,
      }),
    } as unknown as CadastrarVeiculo;

    const controller = new VeiculosController(mockCadastrarVeiculo);
    const spySetStatus = vi.spyOn(controller, 'setStatus');

    const resposta = await controller.cadastrar({
      marca: 'Toyota',
      modelo: 'Corolla',
      anoFabricacao: 2024,
      cor: 'Preto',
      precoAnunciado: '85000.50',
    });

    expect(mockCadastrarVeiculo.executar).toHaveBeenCalledWith({
      marca: 'Toyota',
      modelo: 'Corolla',
      anoFabricacao: 2024,
      cor: 'Preto',
      precoAnunciadoCentavos: 8500050,
    });
    expect(spySetStatus).toHaveBeenCalledWith(201);
    expect(resposta).toEqual({
      id: uuid,
      marca: 'Toyota',
      modelo: 'Corolla',
      anoFabricacao: 2024,
      cor: 'Preto',
      precoAnunciado: '85000.50',
      situacao: SituacaoVeiculo.DISPONIVEL,
      criadoEm: agora,
      atualizadoEm: agora,
    });
  });
});
