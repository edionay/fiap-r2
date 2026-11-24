import mongoose from 'mongoose';
import type { VerificadorSaudeBancoDados } from '../../../application/ports/verificador-saude-banco-dados';

export class VerificadorSaudeMongo implements VerificadorSaudeBancoDados {
  public async estaPronto(): Promise<boolean> {
    return mongoose.connection.readyState === 1;
  }
}
