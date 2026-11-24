import { describe, expect, it, vi } from 'vitest';
import { ProntidaoController } from '../../../../../../src/adapters/inbound/http/controllers/prontidao.controller';
import type { ObterEstadoDeProntidao } from '../../../../../../src/application/saude/obter-estado-de-prontidao';

describe('ProntidaoController (Inbound HTTP Controller)', () => {
  it('deve retornar status ready quando dependencias estiverem prontas', async () => {
    const mockObterEstadoDeProntidao = {
      executar: vi.fn().mockResolvedValue({ status: 'ready' }),
    } as unknown as ObterEstadoDeProntidao;

    const controller = new ProntidaoController(mockObterEstadoDeProntidao);
    const spySetStatus = vi.spyOn(controller, 'setStatus');

    const resposta = await controller.obterProntidao();

    expect(mockObterEstadoDeProntidao.executar).toHaveBeenCalledOnce();
    expect(spySetStatus).not.toHaveBeenCalled();
    expect(resposta).toEqual({ status: 'ready' });
  });

  it('deve retornar status not_ready e definir codigo HTTP 503 quando dependencias nao estiverem prontas', async () => {
    const mockObterEstadoDeProntidao = {
      executar: vi.fn().mockResolvedValue({ status: 'not_ready' }),
    } as unknown as ObterEstadoDeProntidao;

    const controller = new ProntidaoController(mockObterEstadoDeProntidao);
    const spySetStatus = vi.spyOn(controller, 'setStatus');

    const resposta = await controller.obterProntidao();

    expect(mockObterEstadoDeProntidao.executar).toHaveBeenCalledOnce();
    expect(spySetStatus).toHaveBeenCalledWith(503);
    expect(resposta).toEqual({ status: 'not_ready' });
  });
});
