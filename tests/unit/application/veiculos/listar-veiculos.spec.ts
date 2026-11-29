import { describe, expect, it, vi } from 'vitest';
import type { ConsultaVeiculos } from '../../../../src/application/ports/consulta-veiculos';
import { ListarVeiculos } from '../../../../src/application/veiculos/listar-veiculos';
import { AnoFabricacao } from '../../../../src/domain/ano-fabricacao';
import { IdentificadorVeiculo } from '../../../../src/domain/identificador-veiculo';
import { Preco } from '../../../../src/domain/preco';
import { SituacaoVeiculo } from '../../../../src/domain/situacao-veiculo';
import { Veiculo } from '../../../../src/domain/veiculo';


describe('ListarVeiculos (Use Case)', () => {
  const agora = new Date('2026-02-01T12:00:00.000Z');

  it('deve listar veiculos pela situacao solicitada', async () => {
    const v1 = Veiculo.reconstruir({
      identificador: IdentificadorVeiculo.criar(
        'c45b736b-d890-4c8d-9da3-02ef5fa5a109',
      ),
      marca: 'Fiat',
      modelo: 'Uno',
      anoFabricacao: AnoFabricacao.criar(2015, 2026),
      cor: 'Vermelho',
      precoAnunciado: Preco.criarEmCentavos(2500000),
      situacao: SituacaoVeiculo.DISPONIVEL,
      criadoEm: agora,
      atualizadoEm: agora,
    });

    const v2 = Veiculo.reconstruir({
      identificador: IdentificadorVeiculo.criar(
        'e0172bf1-9121-4fa3-911e-ec950b659cbe',
      ),
      marca: 'Honda',
      modelo: 'Civic',
      anoFabricacao: AnoFabricacao.criar(2023, 2026),
      cor: 'Prata',
      precoAnunciado: Preco.criarEmCentavos(11000000),
      situacao: SituacaoVeiculo.DISPONIVEL,
      criadoEm: agora,
      atualizadoEm: agora,
    });

    const consultaVeiculos: ConsultaVeiculos = {
      listarPorSituacao: vi.fn().mockResolvedValue([v1, v2]),
    };

    const useCase = new ListarVeiculos(consultaVeiculos);

    const resultado = await useCase.executar(SituacaoVeiculo.DISPONIVEL);

    expect(consultaVeiculos.listarPorSituacao).toHaveBeenCalledWith(
      SituacaoVeiculo.DISPONIVEL,
    );
    expect(resultado).toHaveLength(2);
    expect(resultado[0]?.marca).toBe('Fiat');
    expect(resultado[1]?.marca).toBe('Honda');
  });

  it('deve listar todos os veiculos quando situacao nao for informada', async () => {
    const consultaVeiculos: ConsultaVeiculos = {
      listarPorSituacao: vi.fn().mockResolvedValue([]),
    };

    const useCase = new ListarVeiculos(consultaVeiculos);

    const resultado = await useCase.executar();

    expect(consultaVeiculos.listarPorSituacao).toHaveBeenCalledWith(undefined);
    expect(resultado).toEqual([]);
  });
});
