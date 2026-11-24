import type { Server } from 'node:http';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as appModule from '../../../src/adapters/inbound/http/app';
import * as conexaoMongoModule from '../../../src/adapters/outbound/mongo/conexao-mongo';
import * as composicaoModule from '../../../src/config/composicao-dependencias';
import * as envModule from '../../../src/config/env';
import { iniciarServidor } from '../../../src/config/server';

vi.mock('../../../src/adapters/outbound/mongo/conexao-mongo');
vi.mock('../../../src/config/env');
vi.mock('../../../src/config/composicao-dependencias');
vi.mock('../../../src/adapters/inbound/http/app');

describe('server (Lifecycle & Composition Root)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve inicializar dependencias, conectar ao MongoDB e iniciar escuta HTTP', async () => {
    vi.spyOn(envModule, 'carregarConfiguracao').mockReturnValue({
      porta: 3333,
      mongodbUri: 'mongodb://localhost:27017/test-db',
    });

    const mockConectarMongo = vi
      .spyOn(conexaoMongoModule, 'conectarMongo')
      .mockResolvedValue(undefined as never);
    const mockDesconectarMongo = vi
      .spyOn(conexaoMongoModule, 'desconectarMongo')
      .mockResolvedValue(undefined);

    const mockDependencias = {} as never;
    vi.spyOn(composicaoModule, 'criarDependenciasProducao').mockReturnValue(
      mockDependencias,
    );

    const mockClose = vi.fn((callback?: (err?: Error) => void) => {
      if (callback !== undefined) {
        callback();
      }
      return {} as Server;
    });

    const mockListen = vi.fn(
      (_porta: number, callback?: () => void) => {
        if (callback !== undefined) {
          callback();
        }
        return { close: mockClose } as unknown as Server;
      },
    );

    vi.spyOn(appModule, 'criarAplicacao').mockReturnValue({
      listen: mockListen,
    } as never);

    const resultado = await iniciarServidor();

    expect(envModule.carregarConfiguracao).toHaveBeenCalled();
    expect(mockConectarMongo).toHaveBeenCalledWith(
      'mongodb://localhost:27017/test-db',
    );
    expect(composicaoModule.criarDependenciasProducao).toHaveBeenCalled();
    expect(appModule.criarAplicacao).toHaveBeenCalledWith(
      mockDependencias,
      expect.anything(),
    );
    expect(mockListen).toHaveBeenCalledWith(3333, expect.any(Function));

    await resultado.fechar();

    expect(mockClose).toHaveBeenCalled();
    expect(mockDesconectarMongo).toHaveBeenCalled();
  });
});
