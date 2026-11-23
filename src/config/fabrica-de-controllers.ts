import type { IocContainer, IocContainerFactory, ServiceIdentifier } from '@tsoa/runtime';
import type { Request } from 'express';

type ConstrutorSemArgumentos<T> = new () => T;

export const iocContainer: IocContainerFactory<Request> = () => {
  const fabrica: IocContainer = {
    get<T>(identificador: ServiceIdentifier<T>): T {
      if (typeof identificador !== 'function') {
        throw new Error('O controller solicitado não pode ser instanciado.');
      }

      const ConstrutorController = identificador as ConstrutorSemArgumentos<T>;
      return new ConstrutorController();
    },
  };

  return fabrica;
};
