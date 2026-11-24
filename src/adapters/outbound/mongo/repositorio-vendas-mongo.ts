import type { Model } from 'mongoose';
import type { RepositorioVendas } from '../../../application/ports/repositorio-vendas';
import type { Veiculo } from '../../../domain/veiculo';
import type { Venda } from '../../../domain/venda';
import {
  VeiculoModel,
  type DocumentoVeiculo,
} from './schemas/veiculo.schema';
import {
  VendaModel,
  type DocumentoVenda,
} from './schemas/venda.schema';

export class RepositorioVendasMongo implements RepositorioVendas {
  public constructor(
    private readonly vendaModel: Model<DocumentoVenda> = VendaModel,
    private readonly veiculoModel: Model<DocumentoVeiculo> = VeiculoModel,
  ) {}

  public async registrar(venda: Venda, veiculoVendido: Veiculo): Promise<void> {
    await this.vendaModel.create({
      _id: venda.identificador,
      veiculoId: venda.veiculoId.valor,
      cpfComprador: venda.cpfComprador.valor,
      vendidoEm: venda.vendidoEm,
      criadoEm: venda.vendidoEm,
    });

    await this.veiculoModel
      .findByIdAndUpdate(
        veiculoVendido.identificador.valor,
        {
          situacao: veiculoVendido.situacao,
          atualizadoEm: veiculoVendido.atualizadoEm,
        },
        { new: true },
      )
      .exec();
  }
}
