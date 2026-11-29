import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  criarAmbienteIntegracao,
  type ContextoIntegracao,
} from './helpers/ambiente-integracao';

describe('Integracao: Dominio de Vendas', () => {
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

  async function cadastrarVeiculoDisponivel(): Promise<string> {
    const cadastro = await request(contexto.aplicacao)
      .post('/veiculos')
      .send({
        marca: 'Toyota',
        modelo: 'Corolla',
        anoFabricacao: 2024,
        cor: 'Preto',
        precoAnunciado: '125000.00',
      });

    return cadastro.body.id as string;
  }

  it('deve registrar uma venda, reservar o veiculo e gerar codigo de pagamento pendente', async () => {
    const veiculoId = await cadastrarVeiculoDisponivel();
    const dataVenda = '2026-02-10T14:30:00.000Z';

    const resposta = await request(contexto.aplicacao)
      .post(`/veiculos/${veiculoId}/reservas`)
      .send({
        cpfComprador: '529.982.247-25',
        vendidoEm: dataVenda,
      });

    expect(resposta.status).toBe(201);
    expect(resposta.body).toMatchObject({
      veiculoId,
      cpfComprador: '52998224725',
      situacaoVeiculo: 'RESERVADO',
      vendidoEm: dataVenda,
    });
    expect(typeof resposta.body.id).toBe('string');
    expect(resposta.body.id).toHaveLength(36);
    expect(typeof resposta.body.codigoPagamento).toBe('string');
    expect(resposta.body.codigoPagamento.length).toBeGreaterThanOrEqual(4);
  });

  it('deve refletir a situacao RESERVADO nas consultas apos o registro da venda', async () => {
    const veiculoId = await cadastrarVeiculoDisponivel();

    await request(contexto.aplicacao)
      .post(`/veiculos/${veiculoId}/reservas`)
      .send({
        cpfComprador: '52998224725',
        vendidoEm: '2026-02-10T14:30:00.000Z',
      });

    const disponiveis = await request(contexto.aplicacao)
      .get('/veiculos')
      .query({ situacao: 'DISPONIVEL' });

    expect(disponiveis.status).toBe(200);
    expect(disponiveis.body).toEqual([]);

    const reservados = await request(contexto.aplicacao)
      .get('/veiculos')
      .query({ situacao: 'RESERVADO' });

    expect(reservados.status).toBe(200);
    expect(reservados.body).toHaveLength(1);
    expect(reservados.body[0].id).toBe(veiculoId);
    expect(reservados.body[0].situacao).toBe('RESERVADO');
  });

  it('deve preencher a data da venda automaticamente quando vendidoEm nao for informado', async () => {
    const veiculoId = await cadastrarVeiculoDisponivel();

    const resposta = await request(contexto.aplicacao)
      .post(`/veiculos/${veiculoId}/reservas`)
      .send({
        cpfComprador: '52998224725',
      });

    expect(resposta.status).toBe(201);
    expect(resposta.body.veiculoId).toBe(veiculoId);
    expect(resposta.body.situacaoVeiculo).toBe('RESERVADO');
    expect(typeof resposta.body.codigoPagamento).toBe('string');
    expect(typeof resposta.body.vendidoEm).toBe('string');
    expect(Number.isNaN(Date.parse(resposta.body.vendidoEm as string))).toBe(
      false,
    );
  });
});
