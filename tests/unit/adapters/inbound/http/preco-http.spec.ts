import { describe, expect, it } from 'vitest';
import { ErroRequisicao } from '../../../../../src/adapters/inbound/http/erro-requisicao';
import {
  converterPrecoParaCentavos,
  formatarCentavos,
} from '../../../../../src/adapters/inbound/http/preco-http';

describe('PrecoHttp (Adapter Inbound)', () => {
  describe('converterPrecoParaCentavos', () => {
    it('deve converter preco decimal string para centavos inteiros', () => {
      expect(converterPrecoParaCentavos('50000.00')).toBe(5000000);
      expect(converterPrecoParaCentavos('75400.99')).toBe(7540099);
      expect(converterPrecoParaCentavos('100')).toBe(10000);
      expect(converterPrecoParaCentavos('0.50')).toBe(50);
    });

    it('deve lancar ErroRequisicao para precos com formato invalido', () => {
      expect(() => converterPrecoParaCentavos('50.000,00')).toThrowError(
        ErroRequisicao,
      );
      expect(() => converterPrecoParaCentavos('abc')).toThrowError(
        ErroRequisicao,
      );
      expect(() => converterPrecoParaCentavos('10.999')).toThrowError(
        ErroRequisicao,
      );
    });
  });

  describe('formatarCentavos', () => {
    it('deve formatar centavos inteiros para string decimal de duas casas', () => {
      expect(formatarCentavos(5000000)).toBe('50000.00');
      expect(formatarCentavos(7540099)).toBe('75400.99');
      expect(formatarCentavos(50)).toBe('0.50');
      expect(formatarCentavos(5)).toBe('0.05');
    });
  });
});
