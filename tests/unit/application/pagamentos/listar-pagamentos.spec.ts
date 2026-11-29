import { describe, expect, it, vi } from 'vitest';
import { ListarPagamentos } from '../../../../src/application/pagamentos/listar-pagamentos';
import type { ConsultaPagamentos } from '../../../../src/application/ports/consulta-pagamentos';
import { CodigoPagamento } from '../../../../src/domain/codigo-pagamento';
import { IdentificadorVeiculo } from '../../../../src/domain/identificador-veiculo';
import { Pagamento } from '../../../../src/domain/pagamento';
import { Preco } from '../../../../src/domain/preco';
import { SituacaoPagamento } from '../../../../src/domain/situacao-pagamento';

describe('ListarPagamentos (Use Case)', () => {
  const agora = new Date('2026-02-01T12:00:00.000Z');
  const uuidVeiculo = 'c45b736b-d890-4c8d-9da3-02ef5fa5a109';

  it('deve listar pagamentos sem filtros quando nenhum parametro for informado', async () => {
    const pagamento = Pagamento.reconstruir({
      identificador: 'pag-uuid-001',
      codigoPagamento: CodigoPagamento.criar('PAY-0001'),
      veiculoId: IdentificadorVeiculo.criar(uuidVeiculo),
      valor: Preco.criarEmCentavos(9000000),
      situacao: SituacaoPagamento.PENDENTE,
      criadoEm: agora,
      atualizadoEm: agora,
    });

    const consultaPagamentos: ConsultaPagamentos = {
      listar: vi.fn().mockResolvedValue([pagamento]),
    };

    const useCase = new ListarPagamentos(consultaPagamentos);

    const resultado = await useCase.executar();

    expect(consultaPagamentos.listar).toHaveBeenCalledWith({
      veiculoId: undefined,
      situacao: undefined,
    });
    expect(resultado).toEqual([
      {
        identificador: 'pag-uuid-001',
        codigoPagamento: 'PAY-0001',
        veiculoId: uuidVeiculo,
        valorCentavos: 9000000,
        situacao: SituacaoPagamento.PENDENTE,
        criadoEm: agora,
        atualizadoEm: agora,
      },
    ]);
  });

  it('deve repassar filtros de veiculoId e situacao para o repositorio', async () => {
    const consultaPagamentos: ConsultaPagamentos = {
      listar: vi.fn().mockResolvedValue([]),
    };

    const useCase = new ListarPagamentos(consultaPagamentos);

    const resultado = await useCase.executar({
      veiculoId: uuidVeiculo,
      situacao: SituacaoPagamento.EFETUADO,
    });

    expect(consultaPagamentos.listar).toHaveBeenCalledWith({
      veiculoId: expect.objectContaining({ valor: uuidVeiculo }),
      situacao: SituacaoPagamento.EFETUADO,
    });
    expect(resultado).toEqual([]);
  });

  it('deve rejeitar veiculoId invalido com ErroDominio', async () => {
    const consultaPagamentos: ConsultaPagamentos = {
      listar: vi.fn(),
    };

    const useCase = new ListarPagamentos(consultaPagamentos);

    await expect(
      useCase.executar({ veiculoId: 'id-invalido' }),
    ).rejects.toThrow();
    expect(consultaPagamentos.listar).not.toHaveBeenCalled();
  });
});
