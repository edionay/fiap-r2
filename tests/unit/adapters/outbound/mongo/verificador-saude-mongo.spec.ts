import mongoose from 'mongoose';
import { describe, expect, it, vi } from 'vitest';
import { VerificadorSaudeMongo } from '../../../../../src/adapters/outbound/mongo/verificador-saude-mongo';

describe('VerificadorSaudeMongo (Outbound Adapter)', () => {
  it('deve retornar true quando mongoose.connection.readyState for 1 (connected)', async () => {
    vi.spyOn(mongoose.connection, 'readyState', 'get').mockReturnValue(1 as any);

    const verificador = new VerificadorSaudeMongo();
    const resultado = await verificador.estaPronto();

    expect(resultado).toBe(true);
  });

  it('deve retornar false quando mongoose.connection.readyState for diferente de 1', async () => {
    vi.spyOn(mongoose.connection, 'readyState', 'get').mockReturnValue(0 as any); // 0 = disconnected

    const verificador = new VerificadorSaudeMongo();
    const resultado = await verificador.estaPronto();

    expect(resultado).toBe(false);
  });
});
