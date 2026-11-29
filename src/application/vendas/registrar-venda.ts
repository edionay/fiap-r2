import { CodigoPagamento } from '../../domain/codigo-pagamento';
import { Cpf } from '../../domain/cpf';
import { IdentificadorVeiculo } from '../../domain/identificador-veiculo';
import { Pagamento } from '../../domain/pagamento';
import type { SituacaoVeiculo } from '../../domain/situacao-veiculo';
import { Venda } from '../../domain/venda';
import { ErroAplicacao } from '../erro-aplicacao';
import type { GeradorIdentificadores } from '../ports/gerador-identificadores';
import type { Relogio } from '../ports/relogio';
import type { RepositorioPagamentos } from '../ports/repositorio-pagamentos';
import type { RepositorioVeiculos } from '../ports/repositorio-veiculos';
import type { RepositorioVendas } from '../ports/repositorio-vendas';

export interface DadosRegistroVenda {
  veiculoId: string;
  cpfComprador: string;
  vendidoEm?: Date | undefined;
}

export interface ResultadoRegistrarVenda {
  identificador: string;
  veiculoId: string;
  cpfComprador: string;
  codigoPagamento: string;
  situacaoVeiculo: SituacaoVeiculo;
  vendidoEm: Date;
}

export class RegistrarVenda {
  public constructor(
    private readonly repositorioVeiculos: RepositorioVeiculos,
    private readonly repositorioVendas: RepositorioVendas,
    private readonly repositorioPagamentos: RepositorioPagamentos,
    private readonly geradorIdentificadores: GeradorIdentificadores,
    private readonly relogio: Relogio,
  ) {}

  public async executar(
    dados: DadosRegistroVenda,
  ): Promise<ResultadoRegistrarVenda> {
    const veiculoId = IdentificadorVeiculo.criar(dados.veiculoId);
    const cpfComprador = Cpf.criar(dados.cpfComprador);
    const veiculo =
      await this.repositorioVeiculos.buscarPorIdentificador(veiculoId);

    if (veiculo === null) {
      throw new ErroAplicacao(
        'VEICULO_NAO_ENCONTRADO',
        'O veiculo informado nao foi encontrado.',
      );
    }

    const dataVenda = dados.vendidoEm ?? this.relogio.agora();
    const veiculoReservado = veiculo.reservar(dataVenda);

    const venda = Venda.registrar({
      identificador: this.geradorIdentificadores.gerar(),
      veiculoId,
      cpfComprador,
      vendidoEm: dataVenda,
    });

    const codigoPagamento = CodigoPagamento.criar(
      this.geradorIdentificadores.gerar(),
    );
    const pagamento = Pagamento.criar({
      identificador: this.geradorIdentificadores.gerar(),
      codigoPagamento,
      veiculoId,
      valor: veiculo.precoAnunciado,
      criadoEm: dataVenda,
    });

    await this.repositorioVendas.registrar(venda, veiculoReservado);
    await this.repositorioPagamentos.salvar(pagamento);

    return {
      identificador: venda.identificador,
      veiculoId: venda.veiculoId.valor,
      cpfComprador: venda.cpfComprador.valor,
      codigoPagamento: pagamento.codigoPagamento.valor,
      situacaoVeiculo: veiculoReservado.situacao,
      vendidoEm: venda.vendidoEm,
    };
  }
}
