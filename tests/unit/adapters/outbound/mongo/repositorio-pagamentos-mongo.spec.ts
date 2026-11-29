import { describe, expect, it, vi } from 'vitest';
import { RepositorioPagamentosMongo } from '../../../../../src/adapters/outbound/mongo/repositorio-pagamentos-mongo';
import { CodigoPagamento } from '../../../../../src/domain/codigo-pagamento';
import { IdentificadorVeiculo } from '../../../../../src/domain/identificador-veiculo';
import { Pagamento } from '../../../../../src/domain/pagamento';
import { Preco } from '../../../../../src/domain/preco';
import { SituacaoPagamento } from '../../../../../src/domain/situacao-pagamento';
import { SituacaoVeiculo } from '../../../../../src/domain/situacao-veiculo';
import { Veiculo } from '../../../../../src/domain/veiculo';
import { AnoFabricacao } from '../../../../../src/domain/ano-fabricacao';

describe('RepositorioPagamentosMongo (Outbound Adapter)', () => {
  const agora = new Date('2026-02-01T10:00:00.000Z');
  const uuidVeiculo = 'c45b736b-d890-4c8d-9da3-02ef5fa5a109';
  const idVeiculo = IdentificadorVeiculo.criar(uuidVeiculo);
  const codStr = 'PAG-TX-100200';
  const codigoPagamento = CodigoPagamento.criar(codStr);

  const pagamentoDominio = Pagamento.reconstruir({
    identificador: 'pag-uuid-001',
    codigoPagamento,
    veiculoId: idVeiculo,
    valor: Preco.criarEmCentavos(9000000),
    situacao: SituacaoPagamento.PENDENTE,
    criadoEm: agora,
    atualizadoEm: agora,
  });

  const docPagamento = {
    _id: 'pag-uuid-001',
    codigoPagamento: codStr,
    veiculoId: uuidVeiculo,
    valorCentavos: 9000000,
    situacao: SituacaoPagamento.PENDENTE,
    criadoEm: agora,
    atualizadoEm: agora,
  };

  const veiculo = Veiculo.reconstruir({
    identificador: idVeiculo,
    marca: 'Hyundai',
    modelo: 'Creta',
    anoFabricacao: AnoFabricacao.criar(2023, 2026),
    cor: 'Branco',
    precoAnunciado: Preco.criarEmCentavos(9000000),
    situacao: SituacaoVeiculo.RESERVADO,
    criadoEm: agora,
    atualizadoEm: agora,
  });

  it('deve salvar pagamento chamando model.create com campos corretos', async () => {
    const mockPagamentoModel = {
      create: vi.fn().mockResolvedValue(docPagamento),
    };

    const repo = new RepositorioPagamentosMongo(
      mockPagamentoModel as any,
      {} as any,
    );

    await repo.salvar(pagamentoDominio);

    expect(mockPagamentoModel.create).toHaveBeenCalledWith({
      _id: 'pag-uuid-001',
      codigoPagamento: codStr,
      veiculoId: uuidVeiculo,
      valorCentavos: 9000000,
      situacao: SituacaoPagamento.PENDENTE,
      criadoEm: agora,
      atualizadoEm: agora,
    });
  });

  it('deve buscar pagamento por codigo de pagamento e reconstruir entidade', async () => {
    const mockPagamentoModel = {
      findOne: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue(docPagamento),
      }),
    };

    const repo = new RepositorioPagamentosMongo(
      mockPagamentoModel as any,
      {} as any,
    );

    const pagamento = await repo.buscarPorCodigo(codigoPagamento);

    expect(mockPagamentoModel.findOne).toHaveBeenCalledWith({
      codigoPagamento: codStr,
    });
    expect(pagamento).not.toBeNull();
    expect(pagamento?.codigoPagamento.valor).toBe(codStr);
    expect(pagamento?.valor.centavos).toBe(9000000);
  });

  it('deve retornar null se pagamento nao for encontrado pelo codigo', async () => {
    const mockPagamentoModel = {
      findOne: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      }),
    };

    const repo = new RepositorioPagamentosMongo(
      mockPagamentoModel as any,
      {} as any,
    );

    const pagamento = await repo.buscarPorCodigo(codigoPagamento);

    expect(pagamento).toBeNull();
  });

  it('deve atualizar pagamento e veiculo com atualizarComVeiculo', async () => {
    const mockPagamentoModel = {
      findByIdAndUpdate: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue({}),
      }),
    };

    const mockVeiculoModel = {
      findByIdAndUpdate: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue({}),
      }),
    };

    const repo = new RepositorioPagamentosMongo(
      mockPagamentoModel as any,
      mockVeiculoModel as any,
    );

    const pagamentoConfirmado = pagamentoDominio.confirmar(
      new Date('2026-02-01T10:10:00.000Z'),
    );
    const veiculoVendido = veiculo.vender(new Date('2026-02-01T10:10:00.000Z'));

    await repo.atualizarComVeiculo(pagamentoConfirmado, veiculoVendido);

    expect(mockPagamentoModel.findByIdAndUpdate).toHaveBeenCalledWith(
      'pag-uuid-001',
      {
        situacao: SituacaoPagamento.EFETUADO,
        atualizadoEm: pagamentoConfirmado.atualizadoEm,
      },
      { new: true },
    );

    expect(mockVeiculoModel.findByIdAndUpdate).toHaveBeenCalledWith(
      uuidVeiculo,
      {
        situacao: SituacaoVeiculo.VENDIDO,
        atualizadoEm: veiculoVendido.atualizadoEm,
      },
      { new: true },
    );
  });

  it('deve listar pagamentos sem filtros ordenados por criacao decrescente', async () => {
    const mockPagamentoModel = {
      find: vi.fn().mockReturnValue({
        sort: vi.fn().mockReturnValue({
          exec: vi.fn().mockResolvedValue([docPagamento]),
        }),
      }),
    };

    const repo = new RepositorioPagamentosMongo(
      mockPagamentoModel as any,
      {} as any,
    );

    const lista = await repo.listar({});

    expect(mockPagamentoModel.find).toHaveBeenCalledWith({});
    expect(lista).toHaveLength(1);
    expect(lista[0]?.codigoPagamento.valor).toBe(codStr);
  });

  it('deve listar pagamentos filtrando por veiculoId e situacao', async () => {
    const mockPagamentoModel = {
      find: vi.fn().mockReturnValue({
        sort: vi.fn().mockReturnValue({
          exec: vi.fn().mockResolvedValue([docPagamento]),
        }),
      }),
    };

    const repo = new RepositorioPagamentosMongo(
      mockPagamentoModel as any,
      {} as any,
    );

    const lista = await repo.listar({
      veiculoId: IdentificadorVeiculo.criar(uuidVeiculo),
      situacao: SituacaoPagamento.PENDENTE,
    });

    expect(mockPagamentoModel.find).toHaveBeenCalledWith({
      veiculoId: uuidVeiculo,
      situacao: SituacaoPagamento.PENDENTE,
    });
    expect(lista).toHaveLength(1);
  });
});
