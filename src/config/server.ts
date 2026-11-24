import type { Server } from 'node:http';
import { criarAplicacao } from '../adapters/inbound/http/app';
import {
  conectarMongo,
  desconectarMongo,
} from '../adapters/outbound/mongo/conexao-mongo';
import { criarDependenciasProducao } from './composicao-dependencias';
import { carregarEspecificacaoOpenApi } from './documentacao-open-api';
import { carregarConfiguracao } from './env';

export interface ServidorExecutando {
  servidorHttp: Server;
  fechar: () => Promise<void>;
}

export async function iniciarServidor(): Promise<ServidorExecutando> {
  const configuracao = carregarConfiguracao();

  await conectarMongo(configuracao.mongodbUri);

  const dependencias = criarDependenciasProducao();
  const especificacaoOpenApi = carregarEspecificacaoOpenApi();
  const aplicacao = criarAplicacao(dependencias, especificacaoOpenApi);

  const servidorHttp = aplicacao.listen(configuracao.porta, () => {
    console.log(
      `Servidor em execucao na porta ${configuracao.porta}.`,
    );
    if (especificacaoOpenApi !== undefined) {
      console.log(
        `Documentacao Swagger disponivel em http://localhost:${configuracao.porta}/docs`,
      );
    }
  });

  let encerrando = false;
  const fechar = async (): Promise<void> => {
    if (encerrando) {
      return;
    }
    encerrando = true;

    await new Promise<void>((resolve, reject) => {
      servidorHttp.close((erro) => {
        if (erro !== undefined && erro !== null) {
          reject(erro);
          return;
        }
        resolve();
      });
    });

    await desconectarMongo();
  };

  return { servidorHttp, fechar };
}

if (process.env.NODE_ENV !== 'test') {
  iniciarServidor()
    .then(({ fechar }) => {
      const encerrarGraciosamente = (sinal: string) => {
        console.log(`Sinal ${sinal} recebido. Encerrando aplicacao...`);
        fechar()
          .then(() => {
            console.log('Aplicacao encerrada com sucesso.');
            process.exit(0);
          })
          .catch((erro) => {
            console.error('Erro ao encerrar aplicacao:', erro);
            process.exit(1);
          });
      };

      process.on('SIGTERM', () => {
        encerrarGraciosamente('SIGTERM');
      });
      process.on('SIGINT', () => {
        encerrarGraciosamente('SIGINT');
      });
    })
    .catch((erro) => {
      console.error('Falha ao iniciar o servidor:', erro);
      process.exit(1);
    });
}
