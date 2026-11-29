import { describe, expect, it, vi } from 'vitest';
import { ErroAplicacao } from '../../../../src/application/erro-aplicacao';
import type { GeradorIdentificadores } from '../../../../src/application/ports/gerador-identificadores';
import type { Relogio } from '../../../../src/application/ports/relogio';
import type { RepositorioPagamentos } from '../../../../src/application/ports/repositorio-pagamentos';
import type { RepositorioVeiculos } from '../../../../src/application/ports/repositorio-veiculos';
import type { RepositorioVendas } from '../../../../src/application/ports/repositorio-vendas';
import { RegistrarVenda } from '../../../../src/application/vendas/registrar-venda';
import { AnoFabricacao } from '../../../../src/domain/ano-fabricacao';
import { IdentificadorVeiculo } from '../../../../src/domain/identificador-veiculo';
import { Preco } from '../../../../src/domain/preco';
import { SituacaoPagamento } from '../../../../src/domain/situacao-pagamento';
import { SituacaoVeiculo } from '../../../../src/domain/situacao-veiculo';
import { Veiculo } from '../../../../src/domain/veiculo';

describe('RegistrarVenda (Use Case)', () => {
  const agora = new Date('2026-02-01T10:00:00.000Z');
  const dataVenda = new Date('2026-02-05T14:30:00.000Z');
  const uuidVeiculo = 'c45b736b-d890-4c8d-9da3-02ef5fa5a109';
  const uuidVenda = 'e0172bf1-9121-4fa3-911e-ec950b659cbe';
  const codigoPagamentoGerado = 'f9172bf1-9121-4fa3-911e-ec950b659999';
  const uuidPagamento = 'a8172bf1-9121-4fa3-911e-ec950b659111';
  const idVeiculo = IdentificadorVeiculo.criar(uuidVeiculo);
  const cpfValido = '52998224725';

  function criarVeiculoExistente(
    situacao: SituacaoVeiculo = SituacaoVeiculo.DISPONIVEL,
  ): Veiculo {
    return Veiculo.reconstruir({
      identificador: idVeiculo,
      marca: 'Volkswagen',
      modelo: 'Golf',
      anoFabricacao: AnoFabricacao.criar(2021, 2026),
      cor: 'Preto',
      precoAnunciado: Preco.criarEmCentavos(9500000),
      situacao,
      criadoEm: agora,
      atualizadoEm: agora,
    });
  }

  function criarCenario(
    veiculoRetornado: Veiculo | null = criarVeiculoExistente(),
  ) {
    const repositorioVeiculos: RepositorioVeiculos = {
      cadastrar: vi.fn(),
      buscarPorIdentificador: vi.fn().mockResolvedValue(veiculoRetornado),
      editar: vi.fn(),
    };

    const repositorioVendas: RepositorioVendas = {
      registrar: vi.fn().mockResolvedValue(undefined),
    };

    const repositorioPagamentos: RepositorioPagamentos = {
      salvar: vi.fn().mockResolvedValue(undefined),
      buscarPorCodigo: vi.fn(),
      atualizarComVeiculo: vi.fn(),
    };

    const geradorIdentificadores: GeradorIdentificadores = {
      gerar: vi
        .fn()
        .mockReturnValueOnce(uuidVenda)
        .mockReturnValueOnce(codigoPagamentoGerado)
        .mockReturnValueOnce(uuidPagamento),
    };

    const relogio: Relogio = {
      agora: vi.fn().mockReturnValue(agora),
    };

    const useCase = new RegistrarVenda(
      repositorioVeiculos,
      repositorioVendas,
      repositorioPagamentos,
      geradorIdentificadores,
      relogio,
    );

    return {
      useCase,
      repositorioVeiculos,
      repositorioVendas,
      repositorioPagamentos,
      geradorIdentificadores,
      relogio,
    };
  }

  it('deve registrar venda, reservar o veiculo e criar pagamento pendente', async () => {
    const {
      useCase,
      repositorioVeiculos,
      repositorioVendas,
      repositorioPagamentos,
    } = criarCenario();

    const resultado = await useCase.executar({
      veiculoId: uuidVeiculo,
      cpfComprador: cpfValido,
      vendidoEm: dataVenda,
    });

    expect(repositorioVeiculos.buscarPorIdentificador).toHaveBeenCalledWith(
      idVeiculo,
    );
    expect(repositorioVendas.registrar).toHaveBeenCalledOnce();
    expect(repositorioPagamentos.salvar).toHaveBeenCalledOnce();

    const pagamentoSalvo = vi.mocked(repositorioPagamentos.salvar).mock
      .calls[0]?.[0];
    expect(pagamentoSalvo?.situacao).toBe(SituacaoPagamento.PENDENTE);
    expect(pagamentoSalvo?.codigoPagamento.valor).toBe(codigoPagamentoGerado);
    expect(pagamentoSalvo?.valor.centavos).toBe(9500000);

    expect(resultado).toEqual({
      identificador: uuidVenda,
      veiculoId: uuidVeiculo,
      cpfComprador: cpfValido,
      codigoPagamento: codigoPagamentoGerado,
      situacaoVeiculo: SituacaoVeiculo.RESERVADO,
      vendidoEm: dataVenda,
    });
  });

  it('deve usar a data atual do relogio se vendidoEm nao for informado', async () => {
    const { useCase, relogio, repositorioVendas, repositorioPagamentos } =
      criarCenario();

    const resultado = await useCase.executar({
      veiculoId: uuidVeiculo,
      cpfComprador: cpfValido,
    });

    expect(relogio.agora).toHaveBeenCalledOnce();
    expect(repositorioVendas.registrar).toHaveBeenCalledOnce();
    expect(repositorioPagamentos.salvar).toHaveBeenCalledOnce();
    expect(resultado.vendidoEm).toEqual(agora);
  });

  it('deve lancar ErroAplicacao se o veiculo nao for encontrado', async () => {
    const { useCase, repositorioVendas, repositorioPagamentos } =
      criarCenario(null);

    await expect(
      useCase.executar({
        veiculoId: uuidVeiculo,
        cpfComprador: cpfValido,
      }),
    ).rejects.toThrowError(ErroAplicacao);

    expect(repositorioVendas.registrar).not.toHaveBeenCalled();
    expect(repositorioPagamentos.salvar).not.toHaveBeenCalled();
  });

  it('deve impedir a venda se o veiculo nao estiver disponivel', async () => {
    const veiculoVendido = criarVeiculoExistente(SituacaoVeiculo.VENDIDO);
    const { useCase, repositorioVendas, repositorioPagamentos } =
      criarCenario(veiculoVendido);

    await expect(
      useCase.executar({
        veiculoId: uuidVeiculo,
        cpfComprador: cpfValido,
      }),
    ).rejects.toThrowError(
      'Apenas veiculos disponiveis podem ser reservados para venda.',
    );

    expect(repositorioVendas.registrar).not.toHaveBeenCalled();
    expect(repositorioPagamentos.salvar).not.toHaveBeenCalled();
  });

  it('deve falhar se o CPF do comprador for invalido', async () => {
    const { useCase, repositorioVendas, repositorioPagamentos } =
      criarCenario();

    await expect(
      useCase.executar({
        veiculoId: uuidVeiculo,
        cpfComprador: '00000000000',
      }),
    ).rejects.toThrowError(
      'O CPF do comprador deve ser valido e conter 11 digitos numericos.',
    );

    expect(repositorioVendas.registrar).not.toHaveBeenCalled();
    expect(repositorioPagamentos.salvar).not.toHaveBeenCalled();
  });
});
