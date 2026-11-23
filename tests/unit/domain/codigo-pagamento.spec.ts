import { describe, expect, it } from 'vitest';
import { CodigoPagamento } from '../../../src/domain/codigo-pagamento';
import { ErroDominio } from '../../../src/domain/erro-dominio';

describe('CodigoPagamento (Value Object)', () => {
  it('deve criar codigo de pagamento valido', () => {
    const cod = CodigoPagamento.criar('PAG-123456');
    expect(cod.valor).toBe('PAG-123456');
  });

  it('deve remover espacos nas extremidades', () => {
    const cod = CodigoPagamento.criar('  PAG-999  ');
    expect(cod.valor).toBe('PAG-999');
  });

  it('deve rejeitar codigos muito curtos (menores que 4 caracteres)', () => {
    expect(() => CodigoPagamento.criar('ABC')).toThrowError(ErroDominio);
  });

  it('deve comparar com igualA', () => {
    const cod1 = CodigoPagamento.criar('PAG-001');
    const cod2 = CodigoPagamento.criar('PAG-001');
    const cod3 = CodigoPagamento.criar('PAG-002');

    expect(cod1.igualA(cod2)).toBe(true);
    expect(cod1.igualA(cod3)).toBe(false);
  });
});
