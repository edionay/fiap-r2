import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  criarAmbienteIntegracao,
  type ContextoIntegracao,
} from './helpers/ambiente-integracao';

describe('Integracao E2E: Fluxo Completo via API HTTP', () => {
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

  it('deve executar o ciclo completo: cadastrar -> editar -> listar -> vender -> confirmar webhook -> listar vendidos', async () => {
    const cadastro1 = await request(contexto.aplicacao)
      .post('/veiculos')
      .send({
        marca: 'Toyota',
        modelo: 'Corolla',
        anoFabricacao: 2024,
        cor: 'Preto',
        precoAnunciado: '140000.00',
      });
    expect(cadastro1.status).toBe(201);
    const id1 = cadastro1.body.id as string;

    const cadastro2 = await request(contexto.aplicacao)
      .post('/veiculos')
      .send({
        marca: 'Fiat',
        modelo: 'Argo',
        anoFabricacao: 2023,
        cor: 'Branco',
        precoAnunciado: '75000.00',
      });
    expect(cadastro2.status).toBe(201);
    const id2 = cadastro2.body.id as string;

    const edicao = await request(contexto.aplicacao)
      .patch(`/veiculos/${id1}`)
      .send({ precoAnunciado: '132000.00' });
    expect(edicao.status).toBe(200);
    expect(edicao.body.precoAnunciado).toBe('132000.00');

    const disponiveisAntes = await request(contexto.aplicacao)
      .get('/veiculos')
      .query({ situacao: 'DISPONIVEL' });
    expect(disponiveisAntes.status).toBe(200);
    expect(disponiveisAntes.body.map((v: { id: string }) => v.id)).toEqual([
      id2,
      id1,
    ]);

    const venda = await request(contexto.aplicacao)
      .post(`/veiculos/${id1}/reservas`)
      .send({
        cpfComprador: '52998224725',
        vendidoEm: '2026-03-01T12:00:00.000Z',
      });
    expect(venda.status).toBe(201);
    expect(venda.body.situacaoVeiculo).toBe('RESERVADO');
    const codigoPagamento = venda.body.codigoPagamento as string;

    const webhook = await request(contexto.aplicacao)
      .post('/pagamentos/webhook')
      .send({
        codigoPagamento,
        status: 'efetuado',
      });
    expect(webhook.status).toBe(200);
    expect(webhook.body.situacaoPagamento).toBe('EFETUADO');
    expect(webhook.body.situacaoVeiculo).toBe('VENDIDO');

    const vendidos = await request(contexto.aplicacao)
      .get('/veiculos')
      .query({ situacao: 'VENDIDO' });
    expect(vendidos.status).toBe(200);
    expect(vendidos.body).toHaveLength(1);
    expect(vendidos.body[0].id).toBe(id1);

    const disponiveisDepois = await request(contexto.aplicacao)
      .get('/veiculos')
      .query({ situacao: 'DISPONIVEL' });
    expect(disponiveisDepois.status).toBe(200);
    expect(disponiveisDepois.body).toHaveLength(1);
    expect(disponiveisDepois.body[0].id).toBe(id2);
  });

  it('deve liberar o veiculo de volta para DISPONIVEL quando o webhook cancelar o pagamento', async () => {
    const cadastro = await request(contexto.aplicacao)
      .post('/veiculos')
      .send({
        marca: 'Honda',
        modelo: 'HR-V',
        anoFabricacao: 2024,
        cor: 'Prata',
        precoAnunciado: '155000.00',
      });
    const veiculoId = cadastro.body.id as string;

    const venda = await request(contexto.aplicacao)
      .post(`/veiculos/${veiculoId}/reservas`)
      .send({ cpfComprador: '52998224725' });
    expect(venda.status).toBe(201);
    const codigoPagamento = venda.body.codigoPagamento as string;

    const webhookCancelamento = await request(contexto.aplicacao)
      .post('/pagamentos/webhook')
      .send({
        codigoPagamento,
        status: 'cancelado',
      });
    expect(webhookCancelamento.status).toBe(200);
    expect(webhookCancelamento.body.situacaoPagamento).toBe('CANCELADO');
    expect(webhookCancelamento.body.situacaoVeiculo).toBe('DISPONIVEL');

    const disponiveis = await request(contexto.aplicacao)
      .get('/veiculos')
      .query({ situacao: 'DISPONIVEL' });
    expect(disponiveis.status).toBe(200);
    expect(disponiveis.body).toHaveLength(1);
    expect(disponiveis.body[0].id).toBe(veiculoId);
  });
});
