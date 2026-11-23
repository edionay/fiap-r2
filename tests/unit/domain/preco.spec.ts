import { describe, expect, it } from 'vitest';
import { ErroDominio } from '../../../src/domain/erro-dominio';
import { Preco } from '../../../src/domain/preco';

describe('Preco (Value Object)', () => {
  it('deve criar um preco valido a partir de centavos inteiros positivos', () => {
    const preco = Preco.criarEmCentavos(5000000); // R$ 50.000,00
    expect(preco.centavos).toBe(5000000);
    expect(preco.emReais()).toBe(50000);
  });

  it('deve lancar ErroDominio para valores menores ou iguais a zero', () => {
    expect(() => Preco.criarEmCentavos(0)).toThrowError(ErroDominio);
    expect(() => Preco.criarEmCentavos(-100)).toThrowError(
      'O preco deve ser um valor positivo e representado em centavos inteiros dentro do limite aceito.',
    );
  });

  it('deve lancar ErroDominio para centavos fracionados', () => {
    expect(() => Preco.criarEmCentavos(1500.5)).toThrowError(ErroDominio);
  });

  it('deve comparar precos com igualA', () => {
    const p1 = Preco.criarEmCentavos(1000);
    const p2 = Preco.criarEmCentavos(1000);
    const p3 = Preco.criarEmCentavos(2000);

    expect(p1.igualA(p2)).toBe(true);
    expect(p1.igualA(p3)).toBe(false);
  });
});
