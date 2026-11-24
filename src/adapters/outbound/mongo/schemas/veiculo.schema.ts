import { Schema, model } from 'mongoose';
import { SituacaoVeiculo } from '../../../../domain/situacao-veiculo';

export interface DocumentoVeiculo {
  _id: string;
  marca: string;
  modelo: string;
  anoFabricacao: number;
  cor: string;
  precoAnunciadoCentavos: number;
  situacao: string;
  criadoEm: Date;
  atualizadoEm: Date;
}


export const VeiculoSchema = new Schema<DocumentoVeiculo>(
  {
    _id: { type: String, required: true },
    marca: { type: String, required: true, trim: true },
    modelo: { type: String, required: true, trim: true },
    anoFabricacao: { type: Number, required: true },
    cor: { type: String, required: true, trim: true },
    precoAnunciadoCentavos: { type: Number, required: true },
    situacao: {
      type: String,
      required: true,
      enum: Object.values(SituacaoVeiculo),
      default: SituacaoVeiculo.DISPONIVEL,
    },
    criadoEm: { type: Date, required: true },
    atualizadoEm: { type: Date, required: true },
  },
  {
    versionKey: false,
    _id: false,
  },
);

VeiculoSchema.index({ situacao: 1, precoAnunciadoCentavos: 1 });

export const VeiculoModel = model<DocumentoVeiculo>('Veiculo', VeiculoSchema);
