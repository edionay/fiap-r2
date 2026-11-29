import type { Model } from 'mongoose';
import type {
  ConsultaPagamentos,
  FiltroPagamentos,
} from '../../../application/ports/consulta-pagamentos';
import type { RepositorioPagamentos } from '../../../application/ports/repositorio-pagamentos';
import { CodigoPagamento } from '../../../domain/codigo-pagamento';
import { IdentificadorVeiculo } from '../../../domain/identificador-veiculo';
import { Pagamento } from '../../../domain/pagamento';
import { Preco } from '../../../domain/preco';
import type { SituacaoPagamento } from '../../../domain/situacao-pagamento';
import type { Veiculo } from '../../../domain/veiculo';
import {
  PagamentoModel,
  type DocumentoPagamento,
} from './schemas/pagamento.schema';
import {
  VeiculoModel,
  type DocumentoVeiculo,
} from './schemas/veiculo.schema';

export function reconstruirPagamentoDeDocumento(
  doc: DocumentoPagamento,
): Pagamento {
  return Pagamento.reconstruir({
    identificador: doc._id,
    codigoPagamento: CodigoPagamento.criar(doc.codigoPagamento),
    veiculoId: IdentificadorVeiculo.criar(doc.veiculoId),
    valor: Preco.criarEmCentavos(doc.valorCentavos),
    situacao: doc.situacao as SituacaoPagamento,
    criadoEm: doc.criadoEm,
    atualizadoEm: doc.atualizadoEm,
  });
}

export class RepositorioPagamentosMongo
  implements RepositorioPagamentos, ConsultaPagamentos
{
  public constructor(
    private readonly pagamentoModel: Model<DocumentoPagamento> = PagamentoModel,
    private readonly veiculoModel: Model<DocumentoVeiculo> = VeiculoModel,
  ) {}

  public async salvar(pagamento: Pagamento): Promise<void> {
    await this.pagamentoModel.create({
      _id: pagamento.identificador,
      codigoPagamento: pagamento.codigoPagamento.valor,
      veiculoId: pagamento.veiculoId.valor,
      valorCentavos: pagamento.valor.centavos,
      situacao: pagamento.situacao,
      criadoEm: pagamento.criadoEm,
      atualizadoEm: pagamento.atualizadoEm,
    });
  }

  public async buscarPorCodigo(
    codigo: CodigoPagamento,
  ): Promise<Pagamento | null> {
    const documento = await this.pagamentoModel
      .findOne({ codigoPagamento: codigo.valor })
      .exec();

    if (documento === null) {
      return null;
    }

    return reconstruirPagamentoDeDocumento(documento);
  }

  public async atualizarComVeiculo(
    pagamento: Pagamento,
    veiculo: Veiculo,
  ): Promise<void> {
    await this.pagamentoModel
      .findByIdAndUpdate(
        pagamento.identificador,
        {
          situacao: pagamento.situacao,
          atualizadoEm: pagamento.atualizadoEm,
        },
        { new: true },
      )
      .exec();

    await this.veiculoModel
      .findByIdAndUpdate(
        veiculo.identificador.valor,
        {
          situacao: veiculo.situacao,
          atualizadoEm: veiculo.atualizadoEm,
        },
        { new: true },
      )
      .exec();
  }

  public async listar(filtro: FiltroPagamentos): Promise<Pagamento[]> {
    const query: Record<string, unknown> = {};

    if (filtro.veiculoId !== undefined) {
      query.veiculoId = filtro.veiculoId.valor;
    }

    if (filtro.situacao !== undefined) {
      query.situacao = filtro.situacao;
    }

    const documentos = await this.pagamentoModel
      .find(query)
      .sort({ criadoEm: -1, _id: 1 })
      .exec();

    return documentos.map(reconstruirPagamentoDeDocumento);
  }
}
