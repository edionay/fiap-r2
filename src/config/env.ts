const PORTA_PADRAO = 3000;
const PORTA_MAXIMA = 65_535;
const MONGODB_URI_PADRAO = 'mongodb://localhost:27017/revenda-veiculos';

export interface ConfiguracaoAplicacao {
  porta: number;
  mongodbUri: string;
}

export function obterPorta(valor: string | undefined): number {
  if (valor === undefined || valor.trim() === '') {
    return PORTA_PADRAO;
  }

  const porta = Number(valor);

  if (!Number.isInteger(porta) || porta < 1 || porta > PORTA_MAXIMA) {
    throw new Error('PORT deve ser um numero inteiro entre 1 e 65535.');
  }

  return porta;
}

export function obterMongodbUri(valor: string | undefined): string {
  if (valor === undefined || valor.trim() === '') {
    return MONGODB_URI_PADRAO;
  }

  const valorLimpo = valor.trim();

  if (
    !valorLimpo.startsWith('mongodb://') &&
    !valorLimpo.startsWith('mongodb+srv://')
  ) {
    throw new Error(
      'MONGODB_URI deve ser uma URL valida do MongoDB (mongodb:// ou mongodb+srv://).',
    );
  }

  return valorLimpo;
}

export function carregarConfiguracao(
  ambiente: NodeJS.ProcessEnv = process.env,
): ConfiguracaoAplicacao {
  return {
    porta: obterPorta(ambiente.PORT),
    mongodbUri: obterMongodbUri(ambiente.MONGODB_URI),
  };
}
