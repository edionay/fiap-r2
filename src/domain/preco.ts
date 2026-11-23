import { ErroDominio } from './erro-dominio';

const LIMITE_MAXIMO_CENTAVOS = 999_999_999_999;

export class Preco {
  private constructor(public readonly centavos: number) {}

  public static criarEmCentavos(centavos: number): Preco {
    if (
      !Number.isSafeInteger(centavos) ||
      centavos <= 0 ||
      centavos > LIMITE_MAXIMO_CENTAVOS
    ) {
      throw new ErroDominio(
        'PRECO_INVALIDO',
        'O preco deve ser um valor positivo e representado em centavos inteiros dentro do limite aceito.',
      );
    }

    return new Preco(centavos);
  }

  public emReais(): number {
    return this.centavos / 100;
  }

  public igualA(outro: Preco): boolean {
    return this.centavos === outro.centavos;
  }
}
