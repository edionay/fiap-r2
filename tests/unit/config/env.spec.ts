import { describe, expect, it } from 'vitest';
import {
  carregarConfiguracao,
  obterMongodbUri,
  obterPorta,
} from '../../../src/config/env';

describe('Configuracao de Ambiente (env)', () => {
  describe('obterPorta', () => {
    it('deve retornar porta padrao 3000 se nao for informada', () => {
      expect(obterPorta(undefined)).toBe(3000);
      expect(obterPorta('')).toBe(3000);
    });

    it('deve converter porta valida para numero', () => {
      expect(obterPorta('8080')).toBe(8080);
    });

    it('deve lancar erro para porta fora do intervalo permitido', () => {
      expect(() => obterPorta('0')).toThrowError(
        'PORT deve ser um numero inteiro entre 1 e 65535.',
      );
      expect(() => obterPorta('70000')).toThrowError(
        'PORT deve ser um numero inteiro entre 1 e 65535.',
      );
      expect(() => obterPorta('abc')).toThrowError(
        'PORT deve ser um numero inteiro entre 1 e 65535.',
      );
    });
  });

  describe('obterMongodbUri', () => {
    it('deve retornar URI padrao se nao for informada', () => {
      expect(obterMongodbUri(undefined)).toBe(
        'mongodb://localhost:27017/revenda-veiculos',
      );
      expect(obterMongodbUri('')).toBe(
        'mongodb://localhost:27017/revenda-veiculos',
      );
    });

    it('deve aceitar URIs validas com mongodb:// e mongodb+srv://', () => {
      expect(obterMongodbUri('mongodb://mongo:27017/banco')).toBe(
        'mongodb://mongo:27017/banco',
      );
      expect(
        obterMongodbUri('mongodb+srv://user:pass@cluster.mongodb.net/banco'),
      ).toBe('mongodb+srv://user:pass@cluster.mongodb.net/banco');
    });

    it('deve rejeitar URIs com protocolo incorreto', () => {
      expect(() => obterMongodbUri('postgres://localhost:5432/banco')).toThrowError(
        'MONGODB_URI deve ser uma URL valida do MongoDB (mongodb:// ou mongodb+srv://).',
      );
    });
  });

  describe('carregarConfiguracao', () => {
    it('deve carregar objeto com porta e mongodbUri', () => {
      const config = carregarConfiguracao({
        PORT: '4000',
        MONGODB_URI: 'mongodb://localhost:27017/teste',
      });

      expect(config.porta).toBe(4000);
      expect(config.mongodbUri).toBe('mongodb://localhost:27017/teste');
    });
  });
});
