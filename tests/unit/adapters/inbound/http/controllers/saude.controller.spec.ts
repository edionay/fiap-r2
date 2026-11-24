import { describe, expect, it } from 'vitest';
import { SaudeController } from '../../../../../../src/adapters/inbound/http/controllers/saude.controller';

describe('SaudeController (Inbound HTTP Controller)', () => {
  it('deve retornar status ok ao verificar a saude da aplicacao', () => {
    const controller = new SaudeController();

    const resposta = controller.obterSaude();

    expect(resposta).toEqual({ status: 'ok' });
  });
});
