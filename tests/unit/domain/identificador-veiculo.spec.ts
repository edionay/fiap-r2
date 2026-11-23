import { describe, expect, it } from 'vitest';
import { ErroDominio } from '../../../src/domain/erro-dominio';
import { IdentificadorVeiculo } from '../../../src/domain/identificador-veiculo';

describe('IdentificadorVeiculo (Value Object)', () => {
  it('deve criar identificador valido a partir de um UUID v4', () => {
    const uuid = 'c45b736b-d890-4c8d-9da3-02ef5fa5a109';
    const id = IdentificadorVeiculo.criar(uuid);
    expect(id.valor).toBe(uuid);
  });

  it('deve normalizar UUID para minusculas', () => {
    const uuid = 'C45B736B-D890-4C8D-9DA3-02EF5FA5A109';
    const id = IdentificadorVeiculo.criar(uuid);
    expect(id.valor).toBe('c45b736b-d890-4c8d-9da3-02ef5fa5a109');
  });

  it('deve rejeitar identificador que nao seja UUID', () => {
    expect(() => IdentificadorVeiculo.criar('12345')).toThrowError(ErroDominio);
    expect(() => IdentificadorVeiculo.criar('invalido-uuid-aqui')).toThrowError(
      'O identificador do veiculo deve ser um UUID valido.',
    );
  });

  it('deve comparar com igualA', () => {
    const id1 = IdentificadorVeiculo.criar('c45b736b-d890-4c8d-9da3-02ef5fa5a109');
    const id2 = IdentificadorVeiculo.criar('c45b736b-d890-4c8d-9da3-02ef5fa5a109');
    const id3 = IdentificadorVeiculo.criar('e0172bf1-9121-4fa3-911e-ec950b659cbe');

    expect(id1.igualA(id2)).toBe(true);
    expect(id1.igualA(id3)).toBe(false);
  });
});
