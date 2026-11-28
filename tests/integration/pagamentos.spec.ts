import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PagamentoModel } from '../../src/adapters/outbound/mongo/schemas/pagamento.schema';
import { VeiculoModel } from '../../src/adapters/outbound/mongo/schemas/veiculo.schema';
import { SituacaoPagamento } from '../../src/domain/situacao-pagamento';
import { SituacaoVeiculo } from '../../src/domain/situacao-veiculo';
import {
  criarAmbienteIntegracao,
  type ContextoIntegracao,
} from './helpers/ambiente-integracao';

describe('Integracao: Dominio de Pagamentos', () => {
  let contexto: ContextoIntegracao;

  beforeAll(async () => {
    contexto = await criarAmbienteIntegracao();
  }, 60000);

  beforeEach(async () => {
    await contexto.limparBanco();
  });

  afterAll(async () => {
    if (contexto !== undefined) {
      await contexto.encerrar();
    }
  });

  async function prepararVeiculoReservadoComPagamento(
    codigoPagamento: string,
    precoAnunciado = '125000.00',
    valorCentavos = 12500000,
  ): Promise<string> {
    const cadastro = await request(contexto.aplicacao)
      .post('/veiculos')
      .send({
        marca: 'Toyota',
        modelo: 'Corolla',
        anoFabricacao: 2024,
        cor: 'Preto',
        precoAnunciado,
      });

    const veiculoId = cadastro.body.id as string;

    await VeiculoModel.updateOne(
      { _id: veiculoId },
      { $set: { situacao: SituacaoVeiculo.RESERVADO } },
    ).exec();

    const agora = new Date();
    await PagamentoModel.create({
      _id: randomUUID(),
      codigoPagamento,
      veiculoId,
      valorCentavos,
      situacao: SituacaoPagamento.PENDENTE,
      criadoEm: agora,
      atualizadoEm: agora,
    });

    return veiculoId;
  }

  it('deve confirmar pagamento via webhook efetuado e marcar veiculo como VENDIDO', async () => {
    const veiculoId = await prepararVeiculoReservadoComPagamento('PAY-INT-001');

    const resposta = await request(contexto.aplicacao)
      .post('/pagamentos/webhook')
      .send({
        codigoPagamento: 'PAY-INT-001',
        status: 'efetuado',
      });

    expect(resposta.status).toBe(200);
    expect(resposta.body).toMatchObject({
      codigoPagamento: 'PAY-INT-001',
      situacaoPagamento: SituacaoPagamento.EFETUADO,
      situacaoVeiculo: SituacaoVeiculo.VENDIDO,
    });
    expect(typeof resposta.body.processadoEm).toBe('string');

    const vendidos = await request(contexto.aplicacao)
      .get('/veiculos')
      .query({ situacao: SituacaoVeiculo.VENDIDO });

    expect(vendidos.status).toBe(200);
    expect(vendidos.body).toHaveLength(1);
    expect(vendidos.body[0].id).toBe(veiculoId);
    expect(vendidos.body[0].situacao).toBe(SituacaoVeiculo.VENDIDO);
  });

  it('deve cancelar pagamento via webhook cancelado e retornar veiculo para DISPONIVEL', async () => {
    const veiculoId = await prepararVeiculoReservadoComPagamento('PAY-INT-002');

    const resposta = await request(contexto.aplicacao)
      .post('/pagamentos/webhook')
      .send({
        codigoPagamento: 'PAY-INT-002',
        status: 'cancelado',
      });

    expect(resposta.status).toBe(200);
    expect(resposta.body).toMatchObject({
      codigoPagamento: 'PAY-INT-002',
      situacaoPagamento: SituacaoPagamento.CANCELADO,
      situacaoVeiculo: SituacaoVeiculo.DISPONIVEL,
    });
    expect(typeof resposta.body.processadoEm).toBe('string');

    const disponiveis = await request(contexto.aplicacao)
      .get('/veiculos')
      .query({ situacao: SituacaoVeiculo.DISPONIVEL });

    expect(disponiveis.status).toBe(200);
    expect(disponiveis.body).toHaveLength(1);
    expect(disponiveis.body[0].id).toBe(veiculoId);
    expect(disponiveis.body[0].situacao).toBe(SituacaoVeiculo.DISPONIVEL);
  });
});
