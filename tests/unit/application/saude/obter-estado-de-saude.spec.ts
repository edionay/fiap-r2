import { describe, expect, it } from 'vitest';
import { obterEstadoDeSaude } from '../../../../src/application/saude/obter-estado-de-saude';

describe('ObterEstadoDeSaude (Use Case)', () => {
  it('deve retornar status ok indicando que a aplicacao esta saudavel', () => {
    const estado = obterEstadoDeSaude();
    expect(estado).toEqual({ status: 'ok' });
  });
});
