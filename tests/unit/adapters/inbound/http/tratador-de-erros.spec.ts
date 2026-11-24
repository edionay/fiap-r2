import { ValidateError } from '@tsoa/runtime';
import { describe, expect, it, vi } from 'vitest';
import { ErroAplicacao } from '../../../../../src/application/erro-aplicacao';
import { ErroRequisicao } from '../../../../../src/adapters/inbound/http/erro-requisicao';
import {
  tratadorDeErros,
  tratadorDeRotaNaoEncontrada,
} from '../../../../../src/adapters/inbound/http/middlewares/tratador-de-erros';
import { ErroDominio } from '../../../../../src/domain/erro-dominio';

describe('TratadorDeErros (Middleware HTTP)', () => {
  function criarRespostaMock() {
    const resposta: any = {};
    resposta.status = vi.fn().mockReturnValue(resposta);
    resposta.json = vi.fn().mockReturnValue(resposta);
    return resposta;
  }

  it('deve responder 404 quando rota nao for encontrada', () => {
    const resposta = criarRespostaMock();

    tratadorDeRotaNaoEncontrada({} as any, resposta, vi.fn());

    expect(resposta.status).toHaveBeenCalledWith(404);
    expect(resposta.json).toHaveBeenCalledWith({
      codigo: 'ROTA_NAO_ENCONTRADA',
      mensagem: 'Rota nao encontrada.',
    });
  });

  it('deve responder 400 quando ocorrer erro de validacao do TSOA', () => {
    const resposta = criarRespostaMock();
    const erro = new ValidateError(
      { campo: { message: 'obrigatorio', value: undefined } },
      'Erro de validacao',
    );

    tratadorDeErros(erro, {} as any, resposta, vi.fn());

    expect(resposta.status).toHaveBeenCalledWith(400);
    expect(resposta.json).toHaveBeenCalledWith(
      expect.objectContaining({
        codigo: 'ERRO_DE_VALIDACAO',
      }),
    );
  });

  it('deve responder 400 quando for ErroRequisicao', () => {
    const resposta = criarRespostaMock();
    const erro = new ErroRequisicao('PRECO_INVALIDO', 'Preco incorreto.');

    tratadorDeErros(erro, {} as any, resposta, vi.fn());

    expect(resposta.status).toHaveBeenCalledWith(400);
    expect(resposta.json).toHaveBeenCalledWith({
      codigo: 'PRECO_INVALIDO',
      mensagem: 'Preco incorreto.',
    });
  });

  it('deve responder 404 quando for ErroAplicacao de entidade nao encontrada', () => {
    const resposta = criarRespostaMock();
    const erro = new ErroAplicacao(
      'VEICULO_NAO_ENCONTRADO',
      'Veiculo nao encontrado.',
    );

    tratadorDeErros(erro, {} as any, resposta, vi.fn());

    expect(resposta.status).toHaveBeenCalledWith(404);
    expect(resposta.json).toHaveBeenCalledWith({
      codigo: 'VEICULO_NAO_ENCONTRADO',
      mensagem: 'Veiculo nao encontrado.',
    });
  });

  it('deve responder 409 quando veiculo ja estiver vendido', () => {
    const resposta = criarRespostaMock();
    const erro = new ErroDominio(
      'VEICULO_JA_VENDIDO',
      'Veiculo ja foi vendido.',
    );

    tratadorDeErros(erro, {} as any, resposta, vi.fn());

    expect(resposta.status).toHaveBeenCalledWith(409);
    expect(resposta.json).toHaveBeenCalledWith({
      codigo: 'VEICULO_JA_VENDIDO',
      mensagem: 'Veiculo ja foi vendido.',
    });
  });

  it('deve responder 422 para outros erros de dominio', () => {
    const resposta = criarRespostaMock();
    const erro = new ErroDominio('CPF_INVALIDO', 'CPF invalido.');

    tratadorDeErros(erro, {} as any, resposta, vi.fn());

    expect(resposta.status).toHaveBeenCalledWith(422);
    expect(resposta.json).toHaveBeenCalledWith({
      codigo: 'CPF_INVALIDO',
      mensagem: 'CPF invalido.',
    });
  });

  it('deve responder 500 para erros genericos nao tratados', () => {
    const resposta = criarRespostaMock();
    const erro = new Error('Falha no disco');

    tratadorDeErros(erro, {} as any, resposta, vi.fn());

    expect(resposta.status).toHaveBeenCalledWith(500);
    expect(resposta.json).toHaveBeenCalledWith({
      codigo: 'ERRO_INTERNO',
      mensagem: 'Ocorreu um erro inesperado.',
    });
  });
});
