import { describe, expect, it } from 'vitest';
import { Cpf } from '../../../src/domain/cpf';
import { IdentificadorVeiculo } from '../../../src/domain/identificador-veiculo';
import { Venda } from '../../../src/domain/venda';

describe('Venda (Entity)', () => {
  const veiculoId = IdentificadorVeiculo.criar(
    'c45b736b-d890-4c8d-9da3-02ef5fa5a109',
  );
  const cpfComprador = Cpf.criar('52998224725');
  const dataVenda = new Date('2026-01-20T14:30:00.000Z');

  it('deve registrar uma venda com sucesso', () => {
    const venda = Venda.registrar({
      identificador: 'venda-123',
      veiculoId,
      cpfComprador,
      vendidoEm: dataVenda,
    });

    expect(venda.identificador).toBe('venda-123');
    expect(venda.veiculoId.valor).toBe(veiculoId.valor);
    expect(venda.cpfComprador.valor).toBe('52998224725');
    expect(venda.vendidoEm).toEqual(dataVenda);
  });

  it('deve reconstruir venda a partir de dados persistidos', () => {
    const venda = Venda.reconstruir({
      identificador: 'venda-persisted-456',
      veiculoId,
      cpfComprador,
      vendidoEm: dataVenda,
    });

    expect(venda.identificador).toBe('venda-persisted-456');
  });
});
