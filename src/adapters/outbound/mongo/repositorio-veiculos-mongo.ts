import type { Model } from 'mongoose';
import type { ConsultaVeiculos } from '../../../application/ports/consulta-veiculos';
import type { RepositorioVeiculos } from '../../../application/ports/repositorio-veiculos';
import { AnoFabricacao } from '../../../domain/ano-fabricacao';
import { IdentificadorVeiculo } from '../../../domain/identificador-veiculo';
import { Preco } from '../../../domain/preco';
import type { SituacaoVeiculo } from '../../../domain/situacao-veiculo';
import { Veiculo } from '../../../domain/veiculo';
import {
  VeiculoModel,
  type DocumentoVeiculo,
} from './schemas/veiculo.schema';

export function reconstruirVeiculoDeDocumento(doc: DocumentoVeiculo): Veiculo {
  return Veiculo.reconstruir({
    identificador: IdentificadorVeiculo.criar(doc._id),
    marca: doc.marca,
    modelo: doc.modelo,
    anoFabricacao: AnoFabricacao.criar(
      doc.anoFabricacao,
      doc.atualizadoEm.getUTCFullYear(),
    ),
    cor: doc.cor,
    precoAnunciado: Preco.criarEmCentavos(doc.precoAnunciadoCentavos),
    situacao: doc.situacao as SituacaoVeiculo,
    criadoEm: doc.criadoEm,
    atualizadoEm: doc.atualizadoEm,
  });
}

export class RepositorioVeiculosMongo
  implements RepositorioVeiculos, ConsultaVeiculos
{
  public constructor(
    private readonly model: Model<DocumentoVeiculo> = VeiculoModel,
  ) {}

  public async cadastrar(veiculo: Veiculo): Promise<void> {
    await this.model.create({
      _id: veiculo.identificador.valor,
      marca: veiculo.marca,
      modelo: veiculo.modelo,
      anoFabricacao: veiculo.anoFabricacao.valor,
      cor: veiculo.cor,
      precoAnunciadoCentavos: veiculo.precoAnunciado.centavos,
      situacao: veiculo.situacao,
      criadoEm: veiculo.criadoEm,
      atualizadoEm: veiculo.atualizadoEm,
    });
  }

  public async buscarPorIdentificador(
    identificador: IdentificadorVeiculo,
  ): Promise<Veiculo | null> {
    const documento = await this.model.findById(identificador.valor).exec();

    if (documento === null) {
      return null;
    }

    return reconstruirVeiculoDeDocumento(documento);
  }

  public async editar(veiculo: Veiculo): Promise<void> {
    await this.model
      .findByIdAndUpdate(
        veiculo.identificador.valor,
        {
          marca: veiculo.marca,
          modelo: veiculo.modelo,
          anoFabricacao: veiculo.anoFabricacao.valor,
          cor: veiculo.cor,
          precoAnunciadoCentavos: veiculo.precoAnunciado.centavos,
          situacao: veiculo.situacao,
          atualizadoEm: veiculo.atualizadoEm,
        },
        { new: true },
      )
      .exec();
  }

  public async listarPorSituacao(
    situacao?: SituacaoVeiculo,
  ): Promise<Veiculo[]> {
    const filtro = situacao !== undefined ? { situacao } : {};
    const documentos = await this.model
      .find(filtro)
      .sort({ precoAnunciadoCentavos: 1, _id: 1 })
      .exec();

    return documentos.map(reconstruirVeiculoDeDocumento);
  }
}
