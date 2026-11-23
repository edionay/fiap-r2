import { describe, expect, it } from 'vitest';
import { AnoFabricacao } from '../../../src/domain/ano-fabricacao';
import { ErroDominio } from '../../../src/domain/erro-dominio';

describe('AnoFabricacao (Value Object)', () => {
  const anoAtual = 2026;

  it('deve criar ano de fabricacao valido', () => {
    const ano = AnoFabricacao.criar(2024, anoAtual);
    expect(ano.valor).toBe(2024);
  });

  it('deve aceitar ate o ano atual + 1', () => {
    const ano = AnoFabricacao.criar(2027, anoAtual);
    expect(ano.valor).toBe(2027);
  });

  it('deve aceitar o primeiro ano do automovel (1886)', () => {
    const ano = AnoFabricacao.criar(1886, anoAtual);
    expect(ano.valor).toBe(1886);
  });

  it('deve rejeitar anos antes de 1886', () => {
    expect(() => AnoFabricacao.criar(1885, anoAtual)).toThrowError(ErroDominio);
  });

  it('deve rejeitar anos apos anoAtual + 1', () => {
    expect(() => AnoFabricacao.criar(2028, anoAtual)).toThrowError(ErroDominio);
  });

  it('deve rejeitar valores nao inteiros', () => {
    expect(() => AnoFabricacao.criar(2024.5, anoAtual)).toThrowError(ErroDominio);
  });

  it('deve comparar com igualA', () => {
    const a1 = AnoFabricacao.criar(2020, anoAtual);
    const a2 = AnoFabricacao.criar(2020, anoAtual);
    const a3 = AnoFabricacao.criar(2021, anoAtual);

    expect(a1.igualA(a2)).toBe(true);
    expect(a1.igualA(a3)).toBe(false);
  });
});
