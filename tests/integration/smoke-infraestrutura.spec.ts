import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  criarAmbienteIntegracao,
  type ContextoIntegracao,
} from './helpers/ambiente-integracao';

describe('Infraestrutura de Testes de Integracao (Smoke Test)', () => {
  let contexto: ContextoIntegracao;

  beforeAll(async () => {
    contexto = await criarAmbienteIntegracao();
  }, 60000);

  afterAll(async () => {
    if (contexto !== undefined) {
      await contexto.encerrar();
    }
  });

  it('deve responder 200 no endpoint de saude (liveness)', async () => {
    const resposta = await request(contexto.aplicacao).get('/health');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ status: 'ok' });
  });

  it('deve responder 200 no endpoint de prontidao conectando com o banco em memoria (readiness)', async () => {
    const resposta = await request(contexto.aplicacao).get('/ready');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ status: 'ready' });
  });
});
