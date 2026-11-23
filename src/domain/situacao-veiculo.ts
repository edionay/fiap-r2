export const SituacaoVeiculo = {
  DISPONIVEL: 'DISPONIVEL',
  RESERVADO: 'RESERVADO',
  VENDIDO: 'VENDIDO',
} as const;

export type SituacaoVeiculo =
  (typeof SituacaoVeiculo)[keyof typeof SituacaoVeiculo];
