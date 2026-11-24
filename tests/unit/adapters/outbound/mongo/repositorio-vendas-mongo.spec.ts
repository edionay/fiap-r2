import { describe, expect, it, vi } from 'vitest';
import { RepositorioVendasMongo } from '../../../../../src/adapters/outbound/mongo/repositorio-vendas-mongo';
import { AnoFabricacao } from '../../../../../src/domain/ano-fabricacao';
import { Cpf } from '../../../../../src/domain/cpf';
import { IdentificadorVeiculo } from '../../../../../src/domain/identificador-veiculo';
import { Preco } from '../../../../../src/domain/preco';
import { SituacaoVeiculo } from '../../../../../src/domain/situacao-veiculo';
import { Veiculo } from '../../../../../src/domain/veiculo';
import { Venda } from '../../../../../src/domain/venda';

describe('RepositorioVendasMongo (Outbound Adapter)', () => {
  const agora = new Date('2026-02-01T10:00:00.000Z');
  const dataVenda = new Date('2026-02-05T15:00:00.000Z');
  const uuidVeiculo = 'c45b736b-d890-4c8d-9da3-02ef5fa5a109';
  const idVeiculo = IdentificadorVeiculo.criar(uuidVeiculo);
  const cpfComprador = Cpf.criar('52998224725');

  const veiculoVendido = Veiculo.reconstruir({
    identificador: idVeiculo,
    marca: 'Volkswagen',
    modelo: 'T-Cross',
    anoFabricacao: AnoFabricacao.criar(2022, 2026),
    cor: 'Cinza',
    precoAnunciado: Preco.criarEmCentavos(11500000),
    situacao: SituacaoVeiculo.VENDIDO,
    criadoEm: agora,
    atualizadoEm: dataVenda,
  });

  const venda = Venda.registrar({
    identificador: 'venda-uuid-001',
    veiculoId: idVeiculo,
    cpfComprador,
    vendidoEm: dataVenda,
  });

  it('deve registrar venda e atualizar status do veiculo para VENDIDO no MongoDB', async () => {
    const mockVendaModel = {
      create: vi.fn().mockResolvedValue({}),
    };

    const mockVeiculoModel = {
      findByIdAndUpdate: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue({}),
      }),
    };

    const repo = new RepositorioVendasMongo(
      mockVendaModel as any,
      mockVeiculoModel as any,
    );

    await repo.registrar(venda, veiculoVendido);

    expect(mockVendaModel.create).toHaveBeenCalledWith({
      _id: 'venda-uuid-001',
      veiculoId: uuidVeiculo,
      cpfComprador: '52998224725',
      vendidoEm: dataVenda,
      criadoEm: dataVenda,
    });

    expect(mockVeiculoModel.findByIdAndUpdate).toHaveBeenCalledWith(
      uuidVeiculo,
      {
        situacao: SituacaoVeiculo.VENDIDO,
        atualizadoEm: dataVenda,
      },
      { new: true },
    );
  });
});
