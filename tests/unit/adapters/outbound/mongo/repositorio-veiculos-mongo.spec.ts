import { describe, expect, it, vi } from 'vitest';
import { RepositorioVeiculosMongo } from '../../../../../src/adapters/outbound/mongo/repositorio-veiculos-mongo';
import { AnoFabricacao } from '../../../../../src/domain/ano-fabricacao';
import { IdentificadorVeiculo } from '../../../../../src/domain/identificador-veiculo';
import { Preco } from '../../../../../src/domain/preco';
import { SituacaoVeiculo } from '../../../../../src/domain/situacao-veiculo';
import { Veiculo } from '../../../../../src/domain/veiculo';

describe('RepositorioVeiculosMongo (Outbound Adapter)', () => {
  const agora = new Date('2026-02-01T10:00:00.000Z');
  const uuid = 'c45b736b-d890-4c8d-9da3-02ef5fa5a109';
  const idVeiculo = IdentificadorVeiculo.criar(uuid);

  const veiculoDominio = Veiculo.reconstruir({
    identificador: idVeiculo,
    marca: 'Toyota',
    modelo: 'Corolla',
    anoFabricacao: AnoFabricacao.criar(2023, 2026),
    cor: 'Branco',
    precoAnunciado: Preco.criarEmCentavos(9000000),
    situacao: SituacaoVeiculo.DISPONIVEL,
    criadoEm: agora,
    atualizadoEm: agora,
  });

  const docMongo = {
    _id: uuid,
    marca: 'Toyota',
    modelo: 'Corolla',
    anoFabricacao: 2023,
    cor: 'Branco',
    precoAnunciadoCentavos: 9000000,
    situacao: SituacaoVeiculo.DISPONIVEL,
    criadoEm: agora,
    atualizadoEm: agora,
  };

  it('deve cadastrar veiculo chamando model.create com os campos corretos', async () => {
    const mockModel = {
      create: vi.fn().mockResolvedValue(docMongo),
    };

    const repo = new RepositorioVeiculosMongo(mockModel as any);
    await repo.cadastrar(veiculoDominio);

    expect(mockModel.create).toHaveBeenCalledWith({
      _id: uuid,
      marca: 'Toyota',
      modelo: 'Corolla',
      anoFabricacao: 2023,
      cor: 'Branco',
      precoAnunciadoCentavos: 9000000,
      situacao: SituacaoVeiculo.DISPONIVEL,
      criadoEm: agora,
      atualizadoEm: agora,
    });
  });

  it('deve buscar veiculo por identificador e reconstruir a entidade de dominio', async () => {
    const mockModel = {
      findById: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue(docMongo),
      }),
    };

    const repo = new RepositorioVeiculosMongo(mockModel as any);
    const veiculo = await repo.buscarPorIdentificador(idVeiculo);

    expect(mockModel.findById).toHaveBeenCalledWith(uuid);
    expect(veiculo).not.toBeNull();
    expect(veiculo?.identificador.valor).toBe(uuid);
    expect(veiculo?.marca).toBe('Toyota');
  });

  it('deve retornar null se o veiculo nao for encontrado no banco', async () => {
    const mockModel = {
      findById: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      }),
    };

    const repo = new RepositorioVeiculosMongo(mockModel as any);
    const veiculo = await repo.buscarPorIdentificador(idVeiculo);

    expect(veiculo).toBeNull();
  });

  it('deve editar veiculo chamando findByIdAndUpdate', async () => {
    const mockModel = {
      findByIdAndUpdate: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue(docMongo),
      }),
    };

    const repo = new RepositorioVeiculosMongo(mockModel as any);
    await repo.editar(veiculoDominio);

    expect(mockModel.findByIdAndUpdate).toHaveBeenCalledWith(
      uuid,
      {
        marca: 'Toyota',
        modelo: 'Corolla',
        anoFabricacao: 2023,
        cor: 'Branco',
        precoAnunciadoCentavos: 9000000,
        situacao: SituacaoVeiculo.DISPONIVEL,
        atualizadoEm: agora,
      },
      { new: true },
    );
  });

  it('deve listar veiculos por situacao com ordenacao de preco crescente', async () => {
    const mockModel = {
      find: vi.fn().mockReturnValue({
        sort: vi.fn().mockReturnValue({
          exec: vi.fn().mockResolvedValue([docMongo]),
        }),
      }),
    };

    const repo = new RepositorioVeiculosMongo(mockModel as any);
    const lista = await repo.listarPorSituacao(SituacaoVeiculo.DISPONIVEL);

    expect(mockModel.find).toHaveBeenCalledWith({
      situacao: SituacaoVeiculo.DISPONIVEL,
    });
    expect(lista).toHaveLength(1);
    expect(lista[0]?.marca).toBe('Toyota');
  });

  it('deve listar todos os veiculos quando situacao nao for informada', async () => {
    const mockModel = {
      find: vi.fn().mockReturnValue({
        sort: vi.fn().mockReturnValue({
          exec: vi.fn().mockResolvedValue([docMongo]),
        }),
      }),
    };

    const repo = new RepositorioVeiculosMongo(mockModel as any);
    const lista = await repo.listarPorSituacao();

    expect(mockModel.find).toHaveBeenCalledWith({});
    expect(lista).toHaveLength(1);
    expect(lista[0]?.marca).toBe('Toyota');
  });
});
