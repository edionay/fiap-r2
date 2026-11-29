import { describe, expect, it } from 'vitest';
import { ListarPagamentos } from '../../../src/application/pagamentos/listar-pagamentos';
import { ProcessarWebhookPagamento } from '../../../src/application/pagamentos/processar-webhook-pagamento';
import { ObterEstadoDeProntidao } from '../../../src/application/saude/obter-estado-de-prontidao';
import { CadastrarVeiculo } from '../../../src/application/veiculos/cadastrar-veiculo';
import { EditarVeiculo } from '../../../src/application/veiculos/editar-veiculo';
import { ListarVeiculos } from '../../../src/application/veiculos/listar-veiculos';
import { RegistrarVenda } from '../../../src/application/vendas/registrar-venda';
import { criarDependenciasProducao } from '../../../src/config/composicao-dependencias';

describe('composicao-dependencias (Composition Root)', () => {
  it('deve instanciar todas as dependencias requeridas da aplicacao com os tipos corretos', () => {
    const dependencias = criarDependenciasProducao();

    expect(dependencias).toBeDefined();
    expect(dependencias.cadastrarVeiculo).toBeInstanceOf(CadastrarVeiculo);
    expect(dependencias.editarVeiculo).toBeInstanceOf(EditarVeiculo);
    expect(dependencias.listarVeiculos).toBeInstanceOf(ListarVeiculos);
    expect(dependencias.registrarVenda).toBeInstanceOf(RegistrarVenda);
    expect(dependencias.processarWebhookPagamento).toBeInstanceOf(
      ProcessarWebhookPagamento,
    );
    expect(dependencias.listarPagamentos).toBeInstanceOf(ListarPagamentos);
    expect(dependencias.obterEstadoDeProntidao).toBeInstanceOf(
      ObterEstadoDeProntidao,
    );
  });
});
