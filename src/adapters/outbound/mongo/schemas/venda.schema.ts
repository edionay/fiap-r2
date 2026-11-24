import { Schema, model } from 'mongoose';

export interface DocumentoVenda {
  _id: string;
  veiculoId: string;
  cpfComprador: string;
  vendidoEm: Date;
  criadoEm: Date;
}

export const VendaSchema = new Schema<DocumentoVenda>(
  {
    _id: { type: String, required: true },
    veiculoId: { type: String, required: true, unique: true },
    cpfComprador: { type: String, required: true, trim: true },
    vendidoEm: { type: Date, required: true },
    criadoEm: { type: Date, required: true, default: () => new Date() },
  },
  {
    versionKey: false,
    _id: false,
  },
);

export const VendaModel = model<DocumentoVenda>('Venda', VendaSchema);
