import { ErroDominio } from './erro-dominio';

function calcularDigito(base: string, pesoInicial: number): number {
  let soma = 0;

  for (let indice = 0; indice < base.length; indice += 1) {
    const digito = base[indice];
    if (digito !== undefined) {
      soma += Number(digito) * (pesoInicial - indice);
    }
  }

  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

function ehCpfValido(valor: string): boolean {
  if (!/^\d{11}$/.test(valor) || /^(\d)\1{10}$/.test(valor)) {
    return false;
  }

  const base = valor.slice(0, 9);
  const primeiroDigito = calcularDigito(base, 10);
  const segundoDigito = calcularDigito(`${base}${String(primeiroDigito)}`, 11);

  return valor.endsWith(`${String(primeiroDigito)}${String(segundoDigito)}`);
}

export class Cpf {
  private constructor(public readonly valor: string) {}

  public static criar(valor: string): Cpf {
    const valorLimpo = valor.replace(/\D/g, '').trim();

    if (!ehCpfValido(valorLimpo)) {
      throw new ErroDominio(
        'CPF_INVALIDO',
        'O CPF do comprador deve ser valido e conter 11 digitos numericos.',
      );
    }

    return new Cpf(valorLimpo);
  }

  public formatado(): string {
    return this.valor.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  public igualA(outro: Cpf): boolean {
    return this.valor === outro.valor;
  }
}
