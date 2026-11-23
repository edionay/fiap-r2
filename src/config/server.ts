import express from 'express';
import { RegisterRoutes } from '../adapters/inbound/http/generated/routes';

const aplicacao = express();
const porta = Number(process.env.PORT) || 3000;

aplicacao.use(express.json());

RegisterRoutes(aplicacao);

export const servidor = aplicacao.listen(porta, () => {
  console.log(`Servidor rodando na porta ${porta}.`);
});
