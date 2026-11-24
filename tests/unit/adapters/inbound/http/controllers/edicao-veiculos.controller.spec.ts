import { describe, expect, it, vi } from 'vitest';
import { EdicaoVeiculosController } from '../../../../../../src/adapters/inbound/http/controllers/edicao-veiculos.controller';
import type { EditarVeiculo } from '../../../../../../src/application/veiculos/editar-veiculo';
import { SituacaoVeiculo } from '../../../../../../src/domain/situacao-veiculo';

describe('EdicaoVeiculosController (Inbound HTTP Controller)', () => {
  const agora = new Date('2026-02-01T10:00:00.000Z');
  const uuid = 'c45b736b-d890-4c8d-9da3-02ef5fa5a109';

  it('deve converter preco decimal quando fornecido, invocar caso de uso e retornar resposta formatada', async () => {
    const mockEditarVeiculo = {
      executar: vi.fn().mockResolvedValue({
        identificador: uuid,
        marca: 'Honda',
        modelo: 'Civic',
        anoFabricacao: 2023,
        cor: 'Azul',
        precoAnunciadoCentavos: 12000000,
        situacao: SituacaoVeiculo.DISPONIVEL,
        criadoEm: agora,
        atualizadoEm: agora,
      }),
    } as unknown as EditarVeiculo;

    const controller = new EdicaoVeiculosController(mockEditarVeiculo);

    const resposta = await controller.editar(uuid, {
      marca: 'Honda',
      modelo: 'Civic',
      anoFabricacao: 2023,
      cor: 'Azul',
      precoAnunciado: '120000.00',
    });

    expect(mockEditarVeiculo.executar).toHaveBeenCalledWith({
      identificador: uuid,
      marca: 'Honda',
      modelo: 'Civic',
      anoFabricacao: 2023,
      cor: 'Azul',
      precoAnunciadoCentavos: 12000000,
    });
    expect(resposta).toEqual({
      id: uuid,
      marca: 'Honda',
      modelo: 'Civic',
      anoFabricacao: 2023,
      cor: 'Azul',
      precoAnunciado: '120000.00',
      situacao: SituacaoVeiculo.DISPONIVEL,
      criadoEm: agora,
      atualizadoEm: agora,
    });
  });

  it('deve repassar preco como undefined quando nao fornecido', async () => {
    const mockEditarVeiculo = {
      executar: vi.fn().mockResolvedValue({
        identificador: uuid,
        marca: 'Toyota',
        modelo: 'Corolla',
        anoFabricacao: 2024,
        cor: 'Branco',
        precoAnunciadoCentavos: 8500000,
        situacao: SituacaoVeiculo.DISPONIVEL,
        criadoEm: agora,
        atualizadoEm: agora,
      }),
    } as unknown as EditarVeiculo;

    const controller = new EdicaoVeiculosController(mockEditarVeiculo);

    const resposta = await controller.editar(uuid, {
      cor: 'Branco',
    });

    expect(mockEditarVeiculo.executar).toHaveBeenCalledWith({
      identificador: uuid,
      marca: undefined,
      modelo: undefined,
      anoFabricacao: undefined,
      cor: 'Branco',
      precoAnunciadoCentavos: undefined,
    });
    expect(resposta.cor).toBe('Branco');
    expect(resposta.precoAnunciado).toBe('85000.00');
  });
});
