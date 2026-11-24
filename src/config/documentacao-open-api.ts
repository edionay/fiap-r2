import fs from 'node:fs';
import path from 'node:path';
import type { EspecificacaoOpenApi } from '../adapters/inbound/http/documentacao-api';

export function carregarEspecificacaoOpenApi(
  caminhoCustomizado?: string,
): EspecificacaoOpenApi | undefined {
  if (caminhoCustomizado !== undefined) {
    if (fs.existsSync(caminhoCustomizado)) {
      try {
        const conteudo = fs.readFileSync(caminhoCustomizado, 'utf-8');
        return JSON.parse(conteudo) as EspecificacaoOpenApi;
      } catch {
        return undefined;
      }
    }
    return undefined;
  }

  const caminhosPossiveis = [
    path.resolve(process.cwd(), 'dist/openapi/swagger.json'),
    path.resolve(__dirname, '../../openapi/swagger.json'),
    path.resolve(__dirname, '../openapi/swagger.json'),
    path.resolve(__dirname, '../../../dist/openapi/swagger.json'),
  ];

  for (const caminho of caminhosPossiveis) {
    if (fs.existsSync(caminho)) {
      try {
        const conteudo = fs.readFileSync(caminho, 'utf-8');
        return JSON.parse(conteudo) as EspecificacaoOpenApi;
      } catch {
        // Continua tentando os proximos caminhos
      }
    }
  }

  return undefined;
}
