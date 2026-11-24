import type { Express } from 'express';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { criarAplicacao } from '../../../src/adapters/inbound/http/app';
import {
  conectarMongo,
  desconectarMongo,
} from '../../../src/adapters/outbound/mongo/conexao-mongo';
import { criarDependenciasProducao } from '../../../src/config/composicao-dependencias';
import { carregarEspecificacaoOpenApi } from '../../../src/config/documentacao-open-api';

export interface ContextoIntegracao {
  aplicacao: Express;
  limparBanco: () => Promise<void>;
  encerrar: () => Promise<void>;
}

export async function criarAmbienteIntegracao(): Promise<ContextoIntegracao> {
  const servidorMongo = await MongoMemoryServer.create();
  const uri = servidorMongo.getUri();

  await conectarMongo(uri);

  const dependencias = criarDependenciasProducao();
  const especificacao = carregarEspecificacaoOpenApi();
  const aplicacao = criarAplicacao(dependencias, especificacao);

  const limparBanco = async (): Promise<void> => {
    const colecoes = mongoose.connection.collections;
    for (const chave of Object.keys(colecoes)) {
      const colecao = colecoes[chave];
      if (colecao !== undefined) {
        await colecao.deleteMany({});
      }
    }
  };

  const encerrar = async (): Promise<void> => {
    await desconectarMongo();
    await servidorMongo.stop();
  };

  return {
    aplicacao,
    limparBanco,
    encerrar,
  };
}
