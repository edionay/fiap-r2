import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { carregarEspecificacaoOpenApi } from '../../../src/config/documentacao-open-api';

describe('documentacao-open-api', () => {
  const caminhosTemporarios: string[] = [];

  afterEach(() => {
    for (const caminho of caminhosTemporarios) {
      if (fs.existsSync(caminho)) {
        fs.unlinkSync(caminho);
      }
    }
    caminhosTemporarios.length = 0;
  });

  it('deve carregar e realizar parse de arquivo de especificacao valido', () => {
    const caminhoTemp = path.join(
      os.tmpdir(),
      `swagger-teste-${Date.now()}.json`,
    );
    caminhosTemporarios.push(caminhoTemp);
    fs.writeFileSync(caminhoTemp, JSON.stringify({ openapi: '3.0.0', info: { title: 'Teste' } }));

    const spec = carregarEspecificacaoOpenApi(caminhoTemp);

    expect(spec).toEqual({ openapi: '3.0.0', info: { title: 'Teste' } });
  });

  it('deve retornar undefined se arquivo customizado nao existir', () => {
    const spec = carregarEspecificacaoOpenApi('/caminho/inexistente/swagger.json');

    expect(spec).toBeUndefined();
  });

  it('deve retornar undefined se conteudo do arquivo customizado for invalido', () => {
    const caminhoTemp = path.join(
      os.tmpdir(),
      `swagger-invalido-${Date.now()}.json`,
    );
    caminhosTemporarios.push(caminhoTemp);
    fs.writeFileSync(caminhoTemp, 'invalido { not json');

    const spec = carregarEspecificacaoOpenApi(caminhoTemp);

    expect(spec).toBeUndefined();
  });

  it('deve tentar carregar especificacao padrao da build se disponivel', () => {
    const spec = carregarEspecificacaoOpenApi();

    if (spec !== undefined) {
      expect(spec).toHaveProperty('openapi');
    } else {
      expect(spec).toBeUndefined();
    }
  });
});
