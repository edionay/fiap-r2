import { describe, expect, it } from 'vitest';
import { RelogioSistema } from '../../../../src/adapters/outbound/relogio-sistema';

describe('RelogioSistema (Outbound Adapter)', () => {
  it('deve retornar a data e hora atual do sistema', () => {
    const relogio = new RelogioSistema();
    const antes = new Date();
    const agora = relogio.agora();
    const depois = new Date();

    expect(agora.getTime()).toBeGreaterThanOrEqual(antes.getTime());
    expect(agora.getTime()).toBeLessThanOrEqual(depois.getTime());
  });
});
