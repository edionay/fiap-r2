import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { desconectarMongo } from '../../src/adapters/outbound/mongo/conexao-mongo';
import {
  criarAmbienteIntegracao,
  type ContextoIntegracao,
} from './helpers/ambiente-integracao';

describe('Integracao: Saude, Prontidao e Documentacao OpenAPI', () => {
  let contexto: ContextoIntegracao;

  beforeAll(async () => {
    contexto = await criarAmbienteIntegracao();
  }, 60000);

  afterAll(async () => {
    if (contexto !== undefined) {
      await contexto.encerrar();
    }
  });

  it('deve retornar 200 no endpoint de liveness GET /health', async () => {
    const resposta = await request(contexto.aplicacao).get('/health');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ status: 'ok' });
  });

  it('deve retornar 200 no endpoint de readiness GET /ready quando banco estiver conectado', async () => {
    const resposta = await request(contexto.aplicacao).get('/ready');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ status: 'ready' });
  });

  it('deve disponibilizar a especificacao OpenAPI em GET /openapi.json com os endpoints da API', async () => {
    const resposta = await request(contexto.aplicacao).get('/openapi.json');

    expect(resposta.status).toBe(200);
    expect(resposta.body.openapi).toBeDefined();
    expect(resposta.body.paths).toBeDefined();
    expect(resposta.body.paths['/veiculos']).toBeDefined();
    expect(resposta.body.paths['/pagamentos/webhook']).toBeDefined();
    expect(resposta.body.paths['/health']).toBeDefined();
    expect(resposta.body.paths['/ready']).toBeDefined();
  });

  it('deve servir a interface Swagger UI em GET /docs/', async () => {
    const resposta = await request(contexto.aplicacao).get('/docs/');

    expect(resposta.status).toBe(200);
    expect(resposta.headers['content-type']).toContain('text/html');
    expect(resposta.text).toContain('swagger-ui');
  });

  it('deve retornar 503 no endpoint GET /ready quando o banco de dados estiver desconectado', async () => {
    await desconectarMongo();

    const resposta = await request(contexto.aplicacao).get('/ready');

    expect(resposta.status).toBe(503);
    expect(resposta.body).toEqual({ status: 'not_ready' });
  });
});
