import { describe, expect, it } from 'vitest';
import { Cpf } from '../../../src/domain/cpf';
import { ErroDominio } from '../../../src/domain/erro-dominio';

describe('Cpf (Value Object)', () => {
  it('deve criar um CPF valido a partir de uma sequencia numerica valida', () => {
    // CPF valido para teste
    const cpf = Cpf.criar('52998224725');
    expect(cpf.valor).toBe('52998224725');
    expect(cpf.formatado()).toBe('529.982.247-25');
  });

  it('deve limpar pontuacao ao criar CPF com mascara', () => {
    const cpf = Cpf.criar('529.982.247-25');
    expect(cpf.valor).toBe('52998224725');
  });

  it('deve lancar ErroDominio se o CPF tiver menos de 11 digitos', () => {
    expect(() => Cpf.criar('1234567890')).toThrowError(ErroDominio);
    expect(() => Cpf.criar('1234567890')).toThrowError(
      'O CPF do comprador deve ser valido e conter 11 digitos numericos.',
    );
  });

  it('deve lancar ErroDominio se todos os digitos forem iguais', () => {
    expect(() => Cpf.criar('11111111111')).toThrowError(ErroDominio);
    expect(() => Cpf.criar('00000000000')).toThrowError(ErroDominio);
    expect(() => Cpf.criar('99999999999')).toThrowError(ErroDominio);
  });

  it('deve lancar ErroDominio se os digitos verificadores forem invalidos', () => {
    expect(() => Cpf.criar('52998224726')).toThrowError(ErroDominio);
  });

  it('deve comparar dois CPFs corretamente com igualA', () => {
    const cpf1 = Cpf.criar('529.982.247-25');
    const cpf2 = Cpf.criar('52998224725');
    const cpf3 = Cpf.criar('11144477735');

    expect(cpf1.igualA(cpf2)).toBe(true);
    expect(cpf1.igualA(cpf3)).toBe(false);
  });

});
