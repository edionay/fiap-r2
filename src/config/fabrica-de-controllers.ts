import type {
  IocContainer,
  IocContainerFactory,
  ServiceIdentifier,
} from '@tsoa/runtime';
import type { Request } from 'express';
import type { DependenciasAplicacao } from '../adapters/inbound/http/app';
import { ConsultasVeiculosController } from '../adapters/inbound/http/controllers/consultas-veiculos.controller';
import { EdicaoVeiculosController } from '../adapters/inbound/http/controllers/edicao-veiculos.controller';
import { PagamentosController } from '../adapters/inbound/http/controllers/pagamentos.controller';
import { ProntidaoController } from '../adapters/inbound/http/controllers/prontidao.controller';
import { VeiculosController } from '../adapters/inbound/http/controllers/veiculos.controller';
import { VendasController } from '../adapters/inbound/http/controllers/vendas.controller';


type ConstrutorSemArgumentos<T> = new () => T;

export const iocContainer: IocContainerFactory<Request> = (requisicao) => {
  const fabrica: IocContainer = {
    get<T>(identificador: ServiceIdentifier<T>): T {
      const dependencias = requisicao.app.locals
        .dependencias as DependenciasAplicacao | undefined;

      if (identificador === (VeiculosController as ServiceIdentifier<T>)) {
        if (dependencias?.cadastrarVeiculo === undefined) {
          throw new Error(
            'A dependencia de cadastro de veiculo nao foi configurada.',
          );
        }

        return new VeiculosController(
          dependencias.cadastrarVeiculo,
        ) as unknown as T;
      }

      if (
        identificador ===
        (ConsultasVeiculosController as ServiceIdentifier<T>)
      ) {
        if (dependencias?.listarVeiculos === undefined) {
          throw new Error(
            'A dependencia de consulta de veiculos nao foi configurada.',
          );
        }

        return new ConsultasVeiculosController(
          dependencias.listarVeiculos,
        ) as unknown as T;
      }

      if (
        identificador ===
        (EdicaoVeiculosController as ServiceIdentifier<T>)
      ) {
        if (dependencias?.editarVeiculo === undefined) {
          throw new Error(
            'A dependencia de edicao de veiculo nao foi configurada.',
          );
        }

        return new EdicaoVeiculosController(
          dependencias.editarVeiculo,
        ) as unknown as T;
      }

      if (identificador === (VendasController as ServiceIdentifier<T>)) {
        if (dependencias?.registrarVenda === undefined) {
          throw new Error(
            'A dependencia de registro de venda nao foi configurada.',
          );
        }

        return new VendasController(
          dependencias.registrarVenda,
        ) as unknown as T;
      }

      if (identificador === (PagamentosController as ServiceIdentifier<T>)) {
        if (
          dependencias?.processarWebhookPagamento === undefined ||
          dependencias?.listarPagamentos === undefined
        ) {
          throw new Error(
            'As dependencias de pagamentos nao foram configuradas.',
          );
        }

        return new PagamentosController(
          dependencias.processarWebhookPagamento,
          dependencias.listarPagamentos,
        ) as unknown as T;
      }

      if (identificador === (ProntidaoController as ServiceIdentifier<T>)) {
        if (dependencias?.obterEstadoDeProntidao === undefined) {
          throw new Error(
            'A dependencia de verificacao de prontidao nao foi configurada.',
          );
        }

        return new ProntidaoController(
          dependencias.obterEstadoDeProntidao,
        ) as unknown as T;
      }


      if (typeof identificador !== 'function') {
        throw new Error('O controller solicitado nao pode ser instanciado.');
      }

      const ConstrutorController = identificador as ConstrutorSemArgumentos<T>;
      return new ConstrutorController();
    },
  };

  return fabrica;
};
