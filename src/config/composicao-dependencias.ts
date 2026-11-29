import type { DependenciasAplicacao } from '../adapters/inbound/http/app';
import { GeradorIdentificadoresUuid } from '../adapters/outbound/gerador-identificadores-uuid';
import { RepositorioPagamentosMongo } from '../adapters/outbound/mongo/repositorio-pagamentos-mongo';
import { RepositorioVeiculosMongo } from '../adapters/outbound/mongo/repositorio-veiculos-mongo';
import { RepositorioVendasMongo } from '../adapters/outbound/mongo/repositorio-vendas-mongo';
import { VerificadorSaudeMongo } from '../adapters/outbound/mongo/verificador-saude-mongo';
import { RelogioSistema } from '../adapters/outbound/relogio-sistema';
import { ListarPagamentos } from '../application/pagamentos/listar-pagamentos';
import { ProcessarWebhookPagamento } from '../application/pagamentos/processar-webhook-pagamento';
import { ObterEstadoDeProntidao } from '../application/saude/obter-estado-de-prontidao';
import { CadastrarVeiculo } from '../application/veiculos/cadastrar-veiculo';
import { EditarVeiculo } from '../application/veiculos/editar-veiculo';
import { ListarVeiculos } from '../application/veiculos/listar-veiculos';
import { RegistrarVenda } from '../application/vendas/registrar-venda';

export function criarDependenciasProducao(): Required<DependenciasAplicacao> {
  const geradorIdentificadores = new GeradorIdentificadoresUuid();
  const relogio = new RelogioSistema();
  const verificadorSaudeMongo = new VerificadorSaudeMongo();

  const repositorioVeiculos = new RepositorioVeiculosMongo();
  const repositorioVendas = new RepositorioVendasMongo();
  const repositorioPagamentos = new RepositorioPagamentosMongo();

  const cadastrarVeiculo = new CadastrarVeiculo(
    repositorioVeiculos,
    geradorIdentificadores,
    relogio,
  );
  const editarVeiculo = new EditarVeiculo(repositorioVeiculos, relogio);
  const listarVeiculos = new ListarVeiculos(repositorioVeiculos);
  const registrarVenda = new RegistrarVenda(
    repositorioVeiculos,
    repositorioVendas,
    repositorioPagamentos,
    geradorIdentificadores,
    relogio,
  );
  const processarWebhookPagamento = new ProcessarWebhookPagamento(
    repositorioPagamentos,
    repositorioVeiculos,
    relogio,
  );
  const listarPagamentos = new ListarPagamentos(repositorioPagamentos);
  const obterEstadoDeProntidao = new ObterEstadoDeProntidao(
    verificadorSaudeMongo,
  );

  return {
    cadastrarVeiculo,
    editarVeiculo,
    listarPagamentos,
    listarVeiculos,
    obterEstadoDeProntidao,
    processarWebhookPagamento,
    registrarVenda,
  };
}
