import { describe, expect, it, vi } from 'vitest';
import type { VerificadorSaudeBancoDados } from '../../../../src/application/ports/verificador-saude-banco-dados';
import { ObterEstadoDeProntidao } from '../../../../src/application/saude/obter-estado-de-prontidao';

describe('ObterEstadoDeProntidao (Use Case)', () => {
  it('deve retornar status ready quando o banco de dados estiver pronto', async () => {
    const verificador: VerificadorSaudeBancoDados = {
      estaPronto: vi.fn().mockResolvedValue(true),
    };

    const useCase = new ObterEstadoDeProntidao(verificador);
    const resultado = await useCase.executar();

    expect(verificador.estaPronto).toHaveBeenCalledOnce();
    expect(resultado).toEqual({ status: 'ready' });
  });

  it('deve retornar status not_ready quando o banco de dados nao estiver pronto', async () => {
    const verificador: VerificadorSaudeBancoDados = {
      estaPronto: vi.fn().mockResolvedValue(false),
    };

    const useCase = new ObterEstadoDeProntidao(verificador);
    const resultado = await useCase.executar();

    expect(verificador.estaPronto).toHaveBeenCalledOnce();
    expect(resultado).toEqual({ status: 'not_ready' });
  });
});
