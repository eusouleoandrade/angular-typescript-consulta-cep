import { TestBed } from '@angular/core/testing';
import { EMPTY, Observable, Subject } from 'rxjs';
import { CepApiError, CepApiService } from '../bff/cep-api.service';
import type { AddressData } from '../bff/bff.types';
import type { ErrorKind } from './cep.model';
import { CepService } from './cep.service';

const address: AddressData = {
  cep: '12345678',
  logradouro: 'Rua das Flores',
  complemento: '',
  bairro: 'Centro',
  localidade: 'São Paulo',
  uf: 'SP',
  ibge: '3550308',
  gia: '',
  ddd: '11',
  siafi: '7107',
};

class CepApiServiceMock {
  readonly query = vi.fn((_cep: string): Observable<AddressData> => EMPTY);
}

describe('CepService', () => {
  let service: CepService;
  let api: CepApiServiceMock;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CepService, { provide: CepApiService, useClass: CepApiServiceMock }],
    });

    service = TestBed.inject(CepService);
    api = TestBed.inject(CepApiService) as unknown as CepApiServiceMock;
  });

  it('starts idle, exposes a readonly signal and is a singleton in the same injector', () => {
    expect(service.queryState()).toEqual({ kind: 'idle' });
    expect('set' in service.queryState).toBe(false);
    expect(TestBed.inject(CepService)).toBe(service);
  });

  it.each(['', '12345'])('rejects invalid CEP %j synchronously without querying the API', (cep) => {
    service.submit(cep);

    expect(service.queryState()).toEqual({
      kind: 'error',
      errorKind: 'validation',
      message: 'Digite um CEP com 8 números.',
    });
    expect(api.query).not.toHaveBeenCalled();
  });

  it('sets loading synchronously and emits success with the address data', () => {
    const response$ = new Subject<AddressData>();
    api.query.mockReturnValue(response$);

    service.submit('12345-678');
    expect(service.queryState()).toEqual({ kind: 'loading' });
    expect(api.query).toHaveBeenCalledWith('12345678');

    response$.next(address);
    response$.complete();

    expect(service.queryState()).toEqual({ kind: 'success', data: address });
  });

  it.each<[ErrorKind, number | undefined]>([
    ['validation', undefined],
    ['not-found', 404],
    ['service-failure', 500],
  ])('preserves a %s CepApiError in query state', (kind, status) => {
    const response$ = new Subject<AddressData>();
    api.query.mockReturnValue(response$);

    service.submit('12345678');
    response$.error(new CepApiError(`Erro ${kind}`, kind, status));

    expect(service.queryState()).toEqual({
      kind: 'error',
      errorKind: kind,
      message: `Erro ${kind}`,
    });
  });

  it('maps an unknown error to a safe service failure', () => {
    const response$ = new Subject<AddressData>();
    api.query.mockReturnValue(response$);

    service.submit('12345678');
    response$.error(new Error('internal detail'));

    expect(service.queryState()).toEqual({
      kind: 'error',
      errorKind: 'service-failure',
      message: 'Não foi possível consultar agora. Tente novamente.',
    });
  });

  it('ignores equivalent CEP submissions while the request is in flight', () => {
    api.query.mockReturnValue(new Subject<AddressData>());

    service.submit('12345-678');
    service.submit('12345678');

    expect(api.query).toHaveBeenCalledTimes(1);
  });

  it('keeps deduplicating the same CEP after next until the request completes', () => {
    const response$ = new Subject<AddressData>();
    api.query.mockReturnValue(response$);

    service.submit('12345678');
    response$.next(address);
    service.submit('12345-678');

    expect(api.query).toHaveBeenCalledTimes(1);

    response$.complete();
    service.submit('12345678');
    expect(api.query).toHaveBeenCalledTimes(2);
  });

  it('cancels an in-flight request when a different CEP is submitted', () => {
    const first = controlledRequest();
    const second = controlledRequest();
    api.query.mockReturnValueOnce(first.observable).mockReturnValueOnce(second.observable);

    service.submit('12345678');
    service.submit('87654321');

    expect(first.wasCancelled()).toBe(true);
    first.source.next({ ...address, cep: '12345678' });
    expect(service.queryState()).toEqual({ kind: 'loading' });

    second.source.next({ ...address, cep: '87654321' });
    expect(service.queryState()).toEqual({
      kind: 'success',
      data: { ...address, cep: '87654321' },
    });
  });

  it('reset cancels an in-flight request and late emissions cannot replace idle', () => {
    const request = controlledRequest();
    api.query.mockReturnValue(request.observable);

    service.submit('12345678');
    service.reset();

    expect(request.wasCancelled()).toBe(true);
    expect(service.queryState()).toEqual({ kind: 'idle' });
    request.source.next(address);
    expect(service.queryState()).toEqual({ kind: 'idle' });
  });

  it('reset returns success and error states to idle', () => {
    const response$ = new Subject<AddressData>();
    api.query.mockReturnValue(response$);
    service.submit('12345678');
    response$.next(address);
    service.reset();
    expect(service.queryState()).toEqual({ kind: 'idle' });

    api.query.mockReturnValue(response$);
    service.submit('12345678');
    response$.error(new CepApiError('Falha', 'service-failure'));
    expect(service.queryState()).toEqual({
      kind: 'error',
      errorKind: 'service-failure',
      message: 'Falha',
    });
    service.reset();
    expect(service.queryState()).toEqual({ kind: 'idle' });
  });

  it('allows the same CEP after completion, error and reset', () => {
    const success$ = new Subject<AddressData>();
    const error$ = new Subject<AddressData>();
    const reset$ = new Subject<AddressData>();
    const retry$ = new Subject<AddressData>();
    api.query
      .mockReturnValueOnce(success$)
      .mockReturnValueOnce(error$)
      .mockReturnValueOnce(reset$)
      .mockReturnValueOnce(retry$);

    service.submit('12345678');
    success$.next(address);
    success$.complete();
    service.submit('12345678');
    error$.error(new CepApiError('Falha', 'service-failure'));
    service.submit('12345678');
    service.reset();
    service.submit('12345678');

    expect(api.query).toHaveBeenCalledTimes(4);
    expect(service.queryState()).toEqual({ kind: 'loading' });
  });
});

function controlledRequest(): {
  source: Subject<AddressData>;
  observable: Observable<AddressData>;
  wasCancelled: () => boolean;
} {
  const source = new Subject<AddressData>();
  let cancelled = false;
  const observable = new Observable<AddressData>((subscriber) => {
    const subscription = source.subscribe(subscriber);
    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  });

  return { source, observable, wasCancelled: () => cancelled };
}
