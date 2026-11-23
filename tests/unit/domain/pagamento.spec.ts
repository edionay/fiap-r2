import { describe, expect, it } from 'vitest';
import { CodigoPagamento } from '../../../src/domain/codigo-pagamento';
import { IdentificadorVeiculo } from '../../../src/domain/identificador-veiculo';
import { Pagamento } from '../../../src/domain/pagamento';
import { Preco } from '../../../src/domain/preco';
import { SituacaoPagamento } from '../../../src/domain/situacao-pagamento';

describe('Pagamento (Entity)', () => {
  const agora = new Date('2026-01-20T10:00:00.000Z');
  const codigoPagamento = CodigoPagamento.criar('PAG-UUID-999');
  const veiculoId = IdentificadorVeiculo.criar(
    'c45b736b-d890-4c8d-9da3-02ef5fa5a109',
  );
  const valor = Preco.criarEmCentavos(5000000);

  it('deve criar um pagamento com situacao inicial PENDENTE', () => {
    const pagamento = Pagamento.criar({
      identificador: 'pag-1',
      codigoPagamento,
      veiculoId,
      valor,
      criadoEm: agora,
    });

    expect(pagamento.identificador).toBe('pag-1');
    expect(pagamento.situacao).toBe(SituacaoPagamento.PENDENTE);
    expect(pagamento.valor.centavos).toBe(5000000);
    expect(pagamento.criadoEm).toEqual(agora);
  });

  it('deve confirmar pagamento pendente para EFETUADO', () => {
    const pagamento = Pagamento.criar({
      identificador: 'pag-1',
      codigoPagamento,
      veiculoId,
      valor,
      criadoEm: agora,
    });

    const dataConfirmacao = new Date('2026-01-20T10:05:00.000Z');
    const pagamentoConfirmado = pagamento.confirmar(dataConfirmacao);

    expect(pagamentoConfirmado.situacao).toBe(SituacaoPagamento.EFETUADO);
    expect(pagamentoConfirmado.atualizadoEm).toEqual(dataConfirmacao);
  });

  it('deve cancelar pagamento pendente para CANCELADO', () => {
    const pagamento = Pagamento.criar({
      identificador: 'pag-1',
      codigoPagamento,
      veiculoId,
      valor,
      criadoEm: agora,
    });

    const dataCancelamento = new Date('2026-01-20T10:10:00.000Z');
    const pagamentoCancelado = pagamento.cancelar(dataCancelamento);

    expect(pagamentoCancelado.situacao).toBe(SituacaoPagamento.CANCELADO);
    expect(pagamentoCancelado.atualizadoEm).toEqual(dataCancelamento);
  });

  it('deve rejeitar confirmacao de pagamento que nao esteja pendente', () => {
    const pagamento = Pagamento.criar({
      identificador: 'pag-1',
      codigoPagamento,
      veiculoId,
      valor,
      criadoEm: agora,
    });

    const pagamentoConfirmado = pagamento.confirmar(new Date());

    expect(() => pagamentoConfirmado.confirmar(new Date())).toThrowError(
      'Apenas pagamentos com situacao pendente podem ser confirmados.',
    );
  });

  it('deve rejeitar cancelamento de pagamento que nao esteja pendente', () => {
    const pagamento = Pagamento.criar({
      identificador: 'pag-1',
      codigoPagamento,
      veiculoId,
      valor,
      criadoEm: agora,
    });

    const pagamentoConfirmado = pagamento.confirmar(new Date());

    expect(() => pagamentoConfirmado.cancelar(new Date())).toThrowError(
      'Apenas pagamentos com situacao pendente podem ser cancelados.',
    );
  });
});
