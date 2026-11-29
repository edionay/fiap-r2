import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  criarAmbienteIntegracao,
  type ContextoIntegracao,
} from './helpers/ambiente-integracao';

describe('Integracao: Tratamento de Erros HTTP e Regras de Negocio', () => {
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

  it('deve retornar 400 ao enviar propriedades extras nao permitidas pelo contrato', async () => {
    const resposta = await request(contexto.aplicacao)
      .post('/veiculos')
      .send({
        marca: 'Toyota',
        modelo: 'Corolla',
        anoFabricacao: 2024,
        cor: 'Preto',
        precoAnunciado: '100000.00',
        campoInesperado: 'valor',
      });

    expect(resposta.status).toBe(400);
    expect(resposta.body.codigo).toBe('ERRO_DE_VALIDACAO');
    expect(resposta.body.detalhes).toBeDefined();
  });

  it('deve retornar 400 ao informar preco com formato invalido', async () => {
    const resposta = await request(contexto.aplicacao)
      .post('/veiculos')
      .send({
        marca: 'Toyota',
        modelo: 'Corolla',
        anoFabricacao: 2024,
        cor: 'Preto',
        precoAnunciado: 'nao-e-um-numero',
      });

    expect(resposta.status).toBe(400);
    expect(resposta.body.codigo).toBeDefined();
    expect(resposta.body.mensagem).toBeDefined();
  });

  it('deve retornar 400 ao informar identificador de veiculo com formato UUID invalido', async () => {
    const resposta = await request(contexto.aplicacao)
      .patch('/veiculos/id-invalido')
      .send({
        cor: 'Azul',
      });

    expect(resposta.status).toBe(400);
    expect(resposta.body.codigo).toBe('IDENTIFICADOR_VEICULO_INVALIDO');
  });

  it('deve retornar 422 ao tentar cadastrar veiculo com ano de fabricacao fora do limite permitido', async () => {
    const resposta = await request(contexto.aplicacao)
      .post('/veiculos')
      .send({
        marca: 'Ford',
        modelo: 'Model T',
        anoFabricacao: 1800,
        cor: 'Preto',
        precoAnunciado: '50000.00',
      });

    expect(resposta.status).toBe(422);
    expect(resposta.body.codigo).toBe('ANO_FABRICACAO_INVALIDO');
  });

  it('deve retornar 422 ao registrar venda com CPF invalido', async () => {
    const cadastro = await request(contexto.aplicacao)
      .post('/veiculos')
      .send({
        marca: 'Honda',
        modelo: 'Civic',
        anoFabricacao: 2024,
        cor: 'Prata',
        precoAnunciado: '130000.00',
      });

    const veiculoId = cadastro.body.id as string;

    const resposta = await request(contexto.aplicacao)
      .post(`/veiculos/${veiculoId}/reservas`)
      .send({
        cpfComprador: '11111111111',
      });

    expect(resposta.status).toBe(422);
    expect(resposta.body.codigo).toBe('CPF_INVALIDO');
  });

  it('deve retornar 404 ao tentar editar ou vender veiculo inexistente', async () => {
    const uuidInexistente = randomUUID();

    const respostaEdicao = await request(contexto.aplicacao)
      .patch(`/veiculos/${uuidInexistente}`)
      .send({
        cor: 'Branco',
      });

    expect(respostaEdicao.status).toBe(404);
    expect(respostaEdicao.body.codigo).toBe('VEICULO_NAO_ENCONTRADO');

    const respostaVenda = await request(contexto.aplicacao)
      .post(`/veiculos/${uuidInexistente}/reservas`)
      .send({
        cpfComprador: '52998224725',
      });

    expect(respostaVenda.status).toBe(404);
    expect(respostaVenda.body.codigo).toBe('VEICULO_NAO_ENCONTRADO');
  });

  it('deve retornar 404 ao enviar webhook para codigo de pagamento inexistente', async () => {
    const resposta = await request(contexto.aplicacao)
      .post('/pagamentos/webhook')
      .send({
        codigoPagamento: 'PAY-INEXISTENTE',
        status: 'efetuado',
      });

    expect(resposta.status).toBe(404);
    expect(resposta.body.codigo).toBe('PAGAMENTO_NAO_ENCONTRADO');
  });

  it('deve retornar 404 ao acessar rota inexistente', async () => {
    const resposta = await request(contexto.aplicacao).get('/rota-que-nao-existe');

    expect(resposta.status).toBe(404);
    expect(resposta.body.codigo).toBe('ROTA_NAO_ENCONTRADA');
  });

  it('deve retornar 409 ao tentar vender um veiculo que ja esta reservado', async () => {
    const cadastro = await request(contexto.aplicacao)
      .post('/veiculos')
      .send({
        marca: 'Volkswagen',
        modelo: 'Polo',
        anoFabricacao: 2024,
        cor: 'Azul',
        precoAnunciado: '90000.00',
      });

    const veiculoId = cadastro.body.id as string;

    const primeiraVenda = await request(contexto.aplicacao)
      .post(`/veiculos/${veiculoId}/reservas`)
      .send({
        cpfComprador: '52998224725',
      });

    expect(primeiraVenda.status).toBe(201);

    const segundaVenda = await request(contexto.aplicacao)
      .post(`/veiculos/${veiculoId}/reservas`)
      .send({
        cpfComprador: '52998224725',
      });

    expect(segundaVenda.status).toBe(409);
    expect(segundaVenda.body.codigo).toBe('VEICULO_INDISPONIVEL_PARA_RESERVA');
  });

  it('deve retornar 409 ao tentar vender ou editar um veiculo que ja foi vendido', async () => {
    const cadastro = await request(contexto.aplicacao)
      .post('/veiculos')
      .send({
        marca: 'Chevrolet',
        modelo: 'Onix',
        anoFabricacao: 2024,
        cor: 'Branco',
        precoAnunciado: '85000.00',
      });

    const veiculoId = cadastro.body.id as string;

    const venda = await request(contexto.aplicacao)
      .post(`/veiculos/${veiculoId}/reservas`)
      .send({
        cpfComprador: '52998224725',
      });

    expect(venda.status).toBe(201);

    const confirmacao = await request(contexto.aplicacao)
      .post('/pagamentos/webhook')
      .send({
        codigoPagamento: venda.body.codigoPagamento as string,
        status: 'efetuado',
      });

    expect(confirmacao.status).toBe(200);

    const novaVenda = await request(contexto.aplicacao)
      .post(`/veiculos/${veiculoId}/reservas`)
      .send({
        cpfComprador: '52998224725',
      });

    expect(novaVenda.status).toBe(409);
    expect(novaVenda.body.codigo).toBe('VEICULO_INDISPONIVEL_PARA_RESERVA');

    const edicao = await request(contexto.aplicacao)
      .patch(`/veiculos/${veiculoId}`)
      .send({
        cor: 'Preto',
      });

    expect(edicao.status).toBe(409);
    expect(edicao.body.codigo).toBe('VEICULO_JA_VENDIDO');
  });
});
