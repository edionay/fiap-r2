import { describe, expect, it, vi } from 'vitest';
import { ErroAplicacao } from '../../../../src/application/erro-aplicacao';
import type { Relogio } from '../../../../src/application/ports/relogio';
import type { RepositorioVeiculos } from '../../../../src/application/ports/repositorio-veiculos';
import { EditarVeiculo } from '../../../../src/application/veiculos/editar-veiculo';
import { AnoFabricacao } from '../../../../src/domain/ano-fabricacao';
import { IdentificadorVeiculo } from '../../../../src/domain/identificador-veiculo';
import { Preco } from '../../../../src/domain/preco';
import { SituacaoVeiculo } from '../../../../src/domain/situacao-veiculo';
import { Veiculo } from '../../../../src/domain/veiculo';


describe('EditarVeiculo (Use Case)', () => {
  const agora = new Date('2026-02-01T12:00:00.000Z');
  const dataEdicao = new Date('2026-02-02T15:00:00.000Z');
  const uuid = 'c45b736b-d890-4c8d-9da3-02ef5fa5a109';
  const idVeiculo = IdentificadorVeiculo.criar(uuid);

  function criarVeiculoExistente(
    situacao: SituacaoVeiculo = SituacaoVeiculo.DISPONIVEL,
  ): Veiculo {

    return Veiculo.reconstruir({
      identificador: idVeiculo,
      marca: 'Toyota',
      modelo: 'Corolla',
      anoFabricacao: AnoFabricacao.criar(2022, 2026),
      cor: 'Branco',
      precoAnunciado: Preco.criarEmCentavos(9000000),
      situacao,
      criadoEm: agora,
      atualizadoEm: agora,
    });
  }

  function criarCenario(veiculoRetornado: Veiculo | null = criarVeiculoExistente()) {
    const repositorioVeiculos: RepositorioVeiculos = {
      cadastrar: vi.fn(),
      buscarPorIdentificador: vi.fn().mockResolvedValue(veiculoRetornado),
      editar: vi.fn().mockResolvedValue(undefined),
    };

    const relogio: Relogio = {
      agora: vi.fn().mockReturnValue(dataEdicao),
    };

    const useCase = new EditarVeiculo(repositorioVeiculos, relogio);

    return { useCase, repositorioVeiculos, relogio };
  }

  it('deve editar veiculo existente com sucesso', async () => {
    const { useCase, repositorioVeiculos } = criarCenario();

    const resultado = await useCase.executar({
      identificador: uuid,
      cor: 'Cinza',
      precoAnunciadoCentavos: 9500000,
    });

    expect(repositorioVeiculos.buscarPorIdentificador).toHaveBeenCalledWith(
      idVeiculo,
    );
    expect(repositorioVeiculos.editar).toHaveBeenCalledOnce();

    expect(resultado.cor).toBe('Cinza');
    expect(resultado.precoAnunciadoCentavos).toBe(9500000);
    expect(resultado.marca).toBe('Toyota');
    expect(resultado.atualizadoEm).toEqual(dataEdicao);
  });

  it('deve lancar ErroAplicacao se veiculo nao existir', async () => {
    const { useCase, repositorioVeiculos } = criarCenario(null);

    await expect(
      useCase.executar({
        identificador: uuid,
        cor: 'Prata',
      }),
    ).rejects.toThrowError(ErroAplicacao);

    expect(repositorioVeiculos.editar).not.toHaveBeenCalled();
  });

  it('deve lancar erro se o veiculo ja estiver vendido', async () => {
    const veiculoVendido = criarVeiculoExistente(SituacaoVeiculo.VENDIDO);
    const { useCase, repositorioVeiculos } = criarCenario(veiculoVendido);

    await expect(
      useCase.executar({
        identificador: uuid,
        cor: 'Prata',
      }),
    ).rejects.toThrowError(
      'Nao e possivel editar os dados de um veiculo ja vendido.',
    );

    expect(repositorioVeiculos.editar).not.toHaveBeenCalled();
  });
});
