import { describe, expect, it } from 'vitest';
import { GeradorIdentificadoresUuid } from '../../../../src/adapters/outbound/gerador-identificadores-uuid';

describe('GeradorIdentificadoresUuid (Outbound Adapter)', () => {
  it('deve gerar identificadores no formato UUID v4 valido', () => {
    const gerador = new GeradorIdentificadoresUuid();
    const id1 = gerador.gerar();
    const id2 = gerador.gerar();

    const regexUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    expect(id1).toMatch(regexUuid);
    expect(id2).toMatch(regexUuid);
    expect(id1).not.toBe(id2);
  });
});
