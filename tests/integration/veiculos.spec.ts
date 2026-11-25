import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  criarAmbienteIntegracao,
  type ContextoIntegracao,
} from './helpers/ambiente-integracao';

describe('Integracao: Dominio de Veiculos', () => {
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

  it('deve cadastrar um veiculo com sucesso e persistir com situacao DISPONIVEL', async () => {
    const dadosCadastro = {
      marca: 'Toyota',
      modelo: 'Corolla',
      anoFabricacao: 2024,
      cor: 'Preto',
      precoAnunciado: '125000.50',
    };

    const resposta = await request(contexto.aplicacao)
      .post('/veiculos')
      .send(dadosCadastro);

    expect(resposta.status).toBe(201);
    expect(resposta.body).toMatchObject({
      marca: 'Toyota',
      modelo: 'Corolla',
      anoFabricacao: 2024,
      cor: 'Preto',
      precoAnunciado: '125000.50',
      situacao: 'DISPONIVEL',
    });
    expect(typeof resposta.body.id).toBe('string');
    expect(resposta.body.id).toHaveLength(36);
    expect(resposta.body.criadoEm).toBeDefined();
    expect(resposta.body.atualizadoEm).toBeDefined();
  });

  it('deve editar informacoes e preco de um veiculo existente', async () => {
    const cadastro = await request(contexto.aplicacao)
      .post('/veiculos')
      .send({
        marca: 'Honda',
        modelo: 'Civic',
        anoFabricacao: 2023,
        cor: 'Cinza',
        precoAnunciado: '110000.00',
      });

    const veiculoId = cadastro.body.id;

    const respostaEdicao = await request(contexto.aplicacao)
      .patch(`/veiculos/${veiculoId}`)
      .send({
        cor: 'Azul Escuro',
        precoAnunciado: '115500.90',
      });

    expect(respostaEdicao.status).toBe(200);
    expect(respostaEdicao.body).toMatchObject({
      id: veiculoId,
      marca: 'Honda',
      modelo: 'Civic',
      anoFabricacao: 2023,
      cor: 'Azul Escuro',
      precoAnunciado: '115500.90',
      situacao: 'DISPONIVEL',
    });
  });

  it('deve listar veiculos disponiveis ordenados por preco de forma crescente', async () => {
    await request(contexto.aplicacao).post('/veiculos').send({
      marca: 'Jeep',
      modelo: 'Compass',
      anoFabricacao: 2022,
      cor: 'Branco',
      precoAnunciado: '140000.00',
    });

    await request(contexto.aplicacao).post('/veiculos').send({
      marca: 'Fiat',
      modelo: 'Mobi',
      anoFabricacao: 2021,
      cor: 'Vermelho',
      precoAnunciado: '48000.00',
    });

    await request(contexto.aplicacao).post('/veiculos').send({
      marca: 'Hyundai',
      modelo: 'HB20',
      anoFabricacao: 2023,
      cor: 'Prata',
      precoAnunciado: '75500.50',
    });

    const resposta = await request(contexto.aplicacao)
      .get('/veiculos')
      .query({ situacao: 'DISPONIVEL' });

    expect(resposta.status).toBe(200);
    expect(Array.isArray(resposta.body)).toBe(true);
    expect(resposta.body).toHaveLength(3);

    expect(resposta.body[0].modelo).toBe('Mobi');
    expect(resposta.body[0].precoAnunciado).toBe('48000.00');

    expect(resposta.body[1].modelo).toBe('HB20');
    expect(resposta.body[1].precoAnunciado).toBe('75500.50');

    expect(resposta.body[2].modelo).toBe('Compass');
    expect(resposta.body[2].precoAnunciado).toBe('140000.00');
  });

  it('deve retornar lista vazia quando nao houver veiculos cadastrados para a situacao solicitada', async () => {
    const resposta = await request(contexto.aplicacao)
      .get('/veiculos')
      .query({ situacao: 'DISPONIVEL' });

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual([]);
  });
});
