import { describe, expect, it, vi } from 'vitest';
import type { GeradorIdentificadores } from '../../../../src/application/ports/gerador-identificadores';
import type { Relogio } from '../../../../src/application/ports/relogio';
import type { RepositorioVeiculos } from '../../../../src/application/ports/repositorio-veiculos';
import { CadastrarVeiculo } from '../../../../src/application/veiculos/cadastrar-veiculo';
import { SituacaoVeiculo } from '../../../../src/domain/situacao-veiculo';


describe('CadastrarVeiculo (Use Case)', () => {
  const agora = new Date('2026-02-01T12:00:00.000Z');
  const uuidGerado = 'c45b736b-d890-4c8d-9da3-02ef5fa5a109';

  function criarCenario() {
    const repositorioVeiculos: RepositorioVeiculos = {
      cadastrar: vi.fn().mockResolvedValue(undefined),
      buscarPorIdentificador: vi.fn(),
      editar: vi.fn(),
    };

    const geradorIdentificadores: GeradorIdentificadores = {
      gerar: vi.fn().mockReturnValue(uuidGerado),
    };

    const relogio: Relogio = {
      agora: vi.fn().mockReturnValue(agora),
    };

    const useCase = new CadastrarVeiculo(
      repositorioVeiculos,
      geradorIdentificadores,
      relogio,
    );

    return { useCase, repositorioVeiculos, geradorIdentificadores, relogio };
  }

  it('deve cadastrar um veiculo com sucesso e persistir no repositorio', async () => {
    const { useCase, repositorioVeiculos, geradorIdentificadores, relogio } =
      criarCenario();

    const resultado = await useCase.executar({
      marca: 'Honda',
      modelo: 'Civic',
      anoFabricacao: 2024,
      cor: 'Azul',
      precoAnunciadoCentavos: 12000000,
    });

    expect(geradorIdentificadores.gerar).toHaveBeenCalledOnce();
    expect(relogio.agora).toHaveBeenCalledOnce();
    expect(repositorioVeiculos.cadastrar).toHaveBeenCalledOnce();

    expect(resultado).toEqual({
      identificador: uuidGerado,
      marca: 'Honda',
      modelo: 'Civic',
      anoFabricacao: 2024,
      cor: 'Azul',
      precoAnunciadoCentavos: 12000000,
      situacao: SituacaoVeiculo.DISPONIVEL,
      criadoEm: agora,
      atualizadoEm: agora,
    });
  });

  it('deve falhar se os dados do veiculo violarem regras de dominio', async () => {
    const { useCase, repositorioVeiculos } = criarCenario();

    await expect(
      useCase.executar({
        marca: '',
        modelo: 'Civic',
        anoFabricacao: 2024,
        cor: 'Azul',
        precoAnunciadoCentavos: 12000000,
      }),
    ).rejects.toThrowError('O campo marca e obrigatorio.');

    expect(repositorioVeiculos.cadastrar).not.toHaveBeenCalled();
  });
});
