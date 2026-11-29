import express, { type Express } from 'express';
import type { CadastrarVeiculo } from '../../../application/veiculos/cadastrar-veiculo';
import type { EditarVeiculo } from '../../../application/veiculos/editar-veiculo';
import type { ListarVeiculos } from '../../../application/veiculos/listar-veiculos';
import type { ObterEstadoDeProntidao } from '../../../application/saude/obter-estado-de-prontidao';
import type { ListarPagamentos } from '../../../application/pagamentos/listar-pagamentos';
import type { ProcessarWebhookPagamento } from '../../../application/pagamentos/processar-webhook-pagamento';
import type { RegistrarVenda } from '../../../application/vendas/registrar-venda';
import {
  registrarDocumentacaoApi,
  type EspecificacaoOpenApi,
} from './documentacao-api';
import { RegisterRoutes } from './generated/routes';
import {
  tratadorDeErros,
  tratadorDeRotaNaoEncontrada,
} from './middlewares/tratador-de-erros';

export interface DependenciasAplicacao {
  cadastrarVeiculo?: CadastrarVeiculo;
  editarVeiculo?: EditarVeiculo;
  listarPagamentos?: ListarPagamentos;
  listarVeiculos?: ListarVeiculos;
  obterEstadoDeProntidao?: ObterEstadoDeProntidao;
  processarWebhookPagamento?: ProcessarWebhookPagamento;
  registrarVenda?: RegistrarVenda;
}


export function criarAplicacao(
  dependencias: DependenciasAplicacao = {},
  especificacaoOpenApi?: EspecificacaoOpenApi,
): Express {
  const aplicacao = express();

  aplicacao.locals.dependencias = dependencias;

  aplicacao.disable('x-powered-by');
  aplicacao.use(express.json({ limit: '1mb' }));

  if (especificacaoOpenApi !== undefined) {
    registrarDocumentacaoApi(aplicacao, especificacaoOpenApi);
  }

  RegisterRoutes(aplicacao);

  aplicacao.use(tratadorDeRotaNaoEncontrada);
  aplicacao.use(tratadorDeErros);

  return aplicacao;
}
