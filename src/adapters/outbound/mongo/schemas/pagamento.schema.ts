import { Schema, model } from 'mongoose';
import { SituacaoPagamento } from '../../../../domain/situacao-pagamento';

export interface DocumentoPagamento {
  _id: string;
  codigoPagamento: string;
  veiculoId: string;
  valorCentavos: number;
  situacao: string;
  criadoEm: Date;
  atualizadoEm: Date;
}

export const PagamentoSchema = new Schema<DocumentoPagamento>(
  {
    _id: { type: String, required: true },
    codigoPagamento: { type: String, required: true, unique: true },
    veiculoId: { type: String, required: true },
    valorCentavos: { type: Number, required: true },
    situacao: {
      type: String,
      required: true,
      enum: Object.values(SituacaoPagamento),
      default: SituacaoPagamento.PENDENTE,
    },
    criadoEm: { type: Date, required: true },
    atualizadoEm: { type: Date, required: true },
  },
  {
    versionKey: false,
    _id: false,
  },
);

export const PagamentoModel = model<DocumentoPagamento>(

  'Pagamento',
  PagamentoSchema,
);
