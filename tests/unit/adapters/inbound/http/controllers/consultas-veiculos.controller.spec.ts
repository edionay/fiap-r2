import { describe, expect, it, vi } from 'vitest';
import { ConsultasVeiculosController } from '../../../../../../src/adapters/inbound/http/controllers/consultas-veiculos.controller';
import type { ListarVeiculos } from '../../../../../../src/application/veiculos/listar-veiculos';
import { SituacaoVeiculo } from '../../../../../../src/domain/situacao-veiculo';

describe('ConsultasVeiculosController (Inbound HTTP Controller)', () => {
  const agora = new Date('2026-02-01T10:00:00.000Z');
  const uuid1 = 'c45b736b-d890-4c8d-9da3-02ef5fa5a109';
  const uuid2 = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';

  it('deve listar veiculos pela situacao e formatar centavos em preco decimal', async () => {
    const mockListarVeiculos = {
      executar: vi.fn().mockResolvedValue([
        {
          identificador: uuid1,
          marca: 'Fiat',
          modelo: 'Uno',
          anoFabricacao: 2015,
          cor: 'Vermelho',
          precoAnunciadoCentavos: 2500000,
          situacao: SituacaoVeiculo.DISPONIVEL,
          criadoEm: agora,
          atualizadoEm: agora,
        },
        {
          identificador: uuid2,
          marca: 'Toyota',
          modelo: 'Corolla',
          anoFabricacao: 2024,
          cor: 'Preto',
          precoAnunciadoCentavos: 9000099,
          situacao: SituacaoVeiculo.DISPONIVEL,
          criadoEm: agora,
          atualizadoEm: agora,
        },
      ]),
    } as unknown as ListarVeiculos;

    const controller = new ConsultasVeiculosController(mockListarVeiculos);

    const resultado = await controller.listar(SituacaoVeiculo.DISPONIVEL);

    expect(mockListarVeiculos.executar).toHaveBeenCalledWith(
      SituacaoVeiculo.DISPONIVEL,
    );
    expect(resultado).toEqual([
      {
        id: uuid1,
        marca: 'Fiat',
        modelo: 'Uno',
        anoFabricacao: 2015,
        cor: 'Vermelho',
        precoAnunciado: '25000.00',
        situacao: SituacaoVeiculo.DISPONIVEL,
        criadoEm: agora,
        atualizadoEm: agora,
      },
      {
        id: uuid2,
        marca: 'Toyota',
        modelo: 'Corolla',
        anoFabricacao: 2024,
        cor: 'Preto',
        precoAnunciado: '90000.99',
        situacao: SituacaoVeiculo.DISPONIVEL,
        criadoEm: agora,
        atualizadoEm: agora,
      },
    ]);
  });

  it('deve retornar lista vazia quando nenhum veiculo for encontrado', async () => {
    const mockListarVeiculos = {
      executar: vi.fn().mockResolvedValue([]),
    } as unknown as ListarVeiculos;

    const controller = new ConsultasVeiculosController(mockListarVeiculos);

    const resultado = await controller.listar(SituacaoVeiculo.VENDIDO);

    expect(mockListarVeiculos.executar).toHaveBeenCalledWith(
      SituacaoVeiculo.VENDIDO,
    );
    expect(resultado).toEqual([]);
  });

  it('deve listar todos os veiculos quando situacao nao for informada', async () => {
    const mockListarVeiculos = {
      executar: vi.fn().mockResolvedValue([]),
    } as unknown as ListarVeiculos;

    const controller = new ConsultasVeiculosController(mockListarVeiculos);

    const resultado = await controller.listar();

    expect(mockListarVeiculos.executar).toHaveBeenCalledWith(undefined);
    expect(resultado).toEqual([]);
  });
});
