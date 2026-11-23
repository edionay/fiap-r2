import { ErroDominio } from './erro-dominio';

export class CodigoPagamento {
  private constructor(public readonly valor: string) {}

  public static criar(valor: string): CodigoPagamento {
    const valorNormalizado = valor.trim();

    if (valorNormalizado.length < 4 || valorNormalizado.length > 100) {
      throw new ErroDominio(
        'CODIGO_PAGAMENTO_INVALIDO',
        'O codigo de pagamento deve ter entre 4 e 100 caracteres.',
      );
    }

    return new CodigoPagamento(valorNormalizado);
  }

  public igualA(outro: CodigoPagamento): boolean {
    return this.valor === outro.valor;
  }
}
