export const SituacaoPagamento = {
  PENDENTE: 'PENDENTE',
  EFETUADO: 'EFETUADO',
  CANCELADO: 'CANCELADO',
} as const;

export type SituacaoPagamento =
  (typeof SituacaoPagamento)[keyof typeof SituacaoPagamento];
