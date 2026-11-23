import { describe, expect, it } from 'vitest';
import { AnoFabricacao } from '../../../src/domain/ano-fabricacao';
import { IdentificadorVeiculo } from '../../../src/domain/identificador-veiculo';
import { Preco } from '../../../src/domain/preco';
import { SituacaoVeiculo } from '../../../src/domain/situacao-veiculo';
import { Veiculo } from '../../../src/domain/veiculo';


describe('Veiculo (Entity)', () => {
  const agora = new Date('2026-01-15T10:00:00.000Z');
  const identificador = IdentificadorVeiculo.criar(
    'c45b736b-d890-4c8d-9da3-02ef5fa5a109',
  );
  const anoFabricacao = AnoFabricacao.criar(2023, 2026);
  const preco = Preco.criarEmCentavos(8500000);

  it('deve cadastrar um veiculo com situacao inicial DISPONIVEL', () => {
    const veiculo = Veiculo.cadastrar({
      identificador,
      marca: 'Toyota',
      modelo: 'Corolla',
      anoFabricacao,
      cor: 'Preto',
      precoAnunciado: preco,
      cadastradoEm: agora,
    });

    expect(veiculo.identificador.valor).toBe('c45b736b-d890-4c8d-9da3-02ef5fa5a109');
    expect(veiculo.marca).toBe('Toyota');
    expect(veiculo.modelo).toBe('Corolla');
    expect(veiculo.cor).toBe('Preto');
    expect(veiculo.situacao).toBe(SituacaoVeiculo.DISPONIVEL);
    expect(veiculo.criadoEm).toEqual(agora);
    expect(veiculo.atualizadoEm).toEqual(agora);
  });

  it('deve rejeitar cadastro com dados obrigatorios vazios', () => {
    expect(() =>
      Veiculo.cadastrar({
        identificador,
        marca: '   ',
        modelo: 'Corolla',
        anoFabricacao,
        cor: 'Preto',
        precoAnunciado: preco,
        cadastradoEm: agora,
      }),
    ).toThrowError('O campo marca e obrigatorio.');
  });

  it('deve permitir editar dados do veiculo mantendo imutabilidade', () => {
    const veiculo = Veiculo.cadastrar({
      identificador,
      marca: 'Toyota',
      modelo: 'Corolla',
      anoFabricacao,
      cor: 'Preto',
      precoAnunciado: preco,
      cadastradoEm: agora,
    });

    const dataEdicao = new Date('2026-01-16T10:00:00.000Z');
    const novoPreco = Preco.criarEmCentavos(8200000);
    const veiculoEditado = veiculo.editar(
      {
        cor: 'Branco',
        precoAnunciado: novoPreco,
      },
      dataEdicao,
    );

    expect(veiculoEditado.cor).toBe('Branco');
    expect(veiculoEditado.precoAnunciado.centavos).toBe(8200000);
    expect(veiculoEditado.marca).toBe('Toyota');
    expect(veiculoEditado.atualizadoEm).toEqual(dataEdicao);
    // Original inalterado
    expect(veiculo.cor).toBe('Preto');
  });

  it('deve impedir edicao de veiculo ja vendido', () => {
    const veiculo = Veiculo.cadastrar({
      identificador,
      marca: 'Toyota',
      modelo: 'Corolla',
      anoFabricacao,
      cor: 'Preto',
      precoAnunciado: preco,
      cadastradoEm: agora,
    });

    const veiculoVendido = veiculo.vender(new Date('2026-01-20T10:00:00.000Z'));

    expect(() =>
      veiculoVendido.editar(
        { cor: 'Vermelho' },
        new Date('2026-01-21T10:00:00.000Z'),
      ),
    ).toThrowError('Nao e possivel editar os dados de um veiculo ja vendido.');
  });

  it('deve transicionar para RESERVADO ao reservar veiculo disponivel', () => {
    const veiculo = Veiculo.cadastrar({
      identificador,
      marca: 'Toyota',
      modelo: 'Corolla',
      anoFabricacao,
      cor: 'Preto',
      precoAnunciado: preco,
      cadastradoEm: agora,
    });

    const dataReserva = new Date('2026-01-18T10:00:00.000Z');
    const veiculoReservado = veiculo.reservar(dataReserva);

    expect(veiculoReservado.situacao).toBe(SituacaoVeiculo.RESERVADO);
    expect(veiculoReservado.atualizadoEm).toEqual(dataReserva);
  });

  it('deve impedir reservar veiculo que nao esteja disponivel', () => {
    const veiculo = Veiculo.cadastrar({
      identificador,
      marca: 'Toyota',
      modelo: 'Corolla',
      anoFabricacao,
      cor: 'Preto',
      precoAnunciado: preco,
      cadastradoEm: agora,
    });

    const veiculoReservado = veiculo.reservar(new Date());

    expect(() => veiculoReservado.reservar(new Date())).toThrowError(
      'Apenas veiculos disponiveis podem ser reservados para venda.',
    );
  });

  it('deve cancelar a reserva e voltar para DISPONIVEL', () => {
    const veiculo = Veiculo.cadastrar({
      identificador,
      marca: 'Toyota',
      modelo: 'Corolla',
      anoFabricacao,
      cor: 'Preto',
      precoAnunciado: preco,
      cadastradoEm: agora,
    });

    const veiculoReservado = veiculo.reservar(new Date('2026-01-18T10:00:00.000Z'));
    const veiculoCancelado = veiculoReservado.cancelarReserva(
      new Date('2026-01-19T10:00:00.000Z'),
    );

    expect(veiculoCancelado.situacao).toBe(SituacaoVeiculo.DISPONIVEL);
  });

  it('deve transicionar para VENDIDO e impedir venda repetida', () => {
    const veiculo = Veiculo.cadastrar({
      identificador,
      marca: 'Toyota',
      modelo: 'Corolla',
      anoFabricacao,
      cor: 'Preto',
      precoAnunciado: preco,
      cadastradoEm: agora,
    });

    const veiculoVendido = veiculo.vender(new Date('2026-01-20T10:00:00.000Z'));
    expect(veiculoVendido.situacao).toBe(SituacaoVeiculo.VENDIDO);

    expect(() => veiculoVendido.vender(new Date())).toThrowError(
      'O veiculo informado ja foi vendido.',
    );
  });

  it('deve reconstruir veiculo a partir de dados persistidos', () => {
    const veiculo = Veiculo.reconstruir({
      identificador,
      marca: 'Honda',
      modelo: 'Civic',
      anoFabricacao,
      cor: 'Prata',
      precoAnunciado: preco,
      situacao: SituacaoVeiculo.VENDIDO,
      criadoEm: agora,
      atualizadoEm: agora,
    });

    expect(veiculo.marca).toBe('Honda');
    expect(veiculo.situacao).toBe(SituacaoVeiculo.VENDIDO);
  });
});
