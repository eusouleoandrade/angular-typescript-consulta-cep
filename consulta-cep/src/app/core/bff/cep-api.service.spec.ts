import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CepApiError, CepApiService } from './cep-api.service';
import type { GetAddressResponse, NotificationMessagesResponse } from './bff.types';

describe('CepApiService', () => {
  let service: CepApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), CepApiService],
    });

    service = TestBed.inject(CepApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('normalizes the CEP and emits typed address data on a valid success response', () => {
    const data = {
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
    const response: GetAddressResponse = { succeeded: true, message: 'OK', data };

    service.query('12.345-678').subscribe((address) => expect(address).toEqual(data));

    const request = httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678');
    expect(request.request.method).toBe('GET');
    request.flush(response);
  });

  it('emits a validation error without making an HTTP request for an invalid CEP', () => {
    service.query('12345').subscribe({
      next: () => expect.unreachable('A consulta deveria falhar para CEP inválido.'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(CepApiError);
        expect((error as CepApiError).kind).toBe('validation');
      },
    });

    httpTesting.expectNone(() => true);
  });

  it('emits the BFF message when the CEP is not found', () => {
    const response: NotificationMessagesResponse = {
      succeeded: false,
      message: 'CEP não encontrado.',
      errors: [{ key: 'cep', message: 'Nenhum endereço foi encontrado para este CEP.' }],
    };

    service.query('12345678').subscribe({
      next: () => expect.unreachable('A consulta deveria falhar para CEP inexistente.'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(CepApiError);
        expect((error as CepApiError).kind).toBe('not-found');
        expect((error as CepApiError).message).toBe(
          'Nenhum endereço foi encontrado para este CEP.',
        );
      },
    });

    httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678').flush(response, {
      status: 404,
      statusText: 'Not Found',
    });
  });

  it('uses the approved local fallback when a not-found response has no useful message', () => {
    const response: NotificationMessagesResponse = {
      succeeded: false,
      message: '   ',
      errors: [],
    };

    service.query('12345678').subscribe({
      next: () => expect.unreachable('A consulta deveria falhar para CEP inexistente.'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(CepApiError);
        expect((error as CepApiError).message).toBe(
          'Não encontramos um endereço para este CEP. Confira os números e tente novamente.',
        );
      },
    });

    httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678').flush(response, {
      status: 404,
      statusText: 'Not Found',
    });
  });

  it('emits a structured service failure for bad requests', () => {
    const response: NotificationMessagesResponse = {
      succeeded: false,
      message: 'CEP inválido.',
      errors: [],
    };

    service.query('12345678').subscribe({
      next: () => expect.unreachable('A consulta deveria falhar para Bad Request.'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(CepApiError);
        expect((error as CepApiError).kind).toBe('service-failure');
        expect((error as CepApiError).message).toBe('CEP inválido.');
      },
    });

    httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678').flush(response, {
      status: 400,
      statusText: 'Bad Request',
    });
  });

  it('uses the approved service fallback when a bad request has no useful message', () => {
    const response: NotificationMessagesResponse = {
      succeeded: false,
      message: '   ',
      errors: [],
    };

    service.query('12345678').subscribe({
      next: () => expect.unreachable('A consulta deveria falhar para Bad Request.'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(CepApiError);
        expect((error as CepApiError).message).toBe(
          'Não foi possível consultar agora. Tente novamente.',
        );
      },
    });

    httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678').flush(response, {
      status: 400,
      statusText: 'Bad Request',
    });
  });

  it('falls back to the envelope message when the first BFF error message is blank', () => {
    const response: NotificationMessagesResponse = {
      succeeded: false,
      message: 'CEP inválido.',
      errors: [{ key: 'cep', message: '   ' }],
    };

    service.query('12345678').subscribe({
      next: () => expect.unreachable('A consulta deveria falhar para Bad Request.'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(CepApiError);
        expect((error as CepApiError).message).toBe('CEP inválido.');
      },
    });

    httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678').flush(response, {
      status: 400,
      statusText: 'Bad Request',
    });
  });

  it('uses the envelope message when the first BFF error item is malformed', () => {
    service.query('12345678').subscribe({
      next: () => expect.unreachable('A consulta deveria falhar para resposta malformada.'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(CepApiError);
        expect((error as CepApiError).message).toBe(
          'Mensagem que não passou pela validação do contrato.',
        );
      },
    });

    httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678').flush(
      {
        succeeded: false,
        message: 'Mensagem que não passou pela validação do contrato.',
        errors: [{ key: 'cep', message: 42 }],
      },
      { status: 400, statusText: 'Bad Request' },
    );
  });

  it('emits a structured service failure when the BFF is unavailable', () => {
    service.query('12345678').subscribe({
      next: () => expect.unreachable('A consulta deveria falhar quando o BFF está indisponível.'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(CepApiError);
        expect((error as CepApiError).kind).toBe('service-failure');
        expect((error as CepApiError).message).toBe(
          'Não foi possível consultar agora. Tente novamente.',
        );
      },
    });

    httpTesting
      .expectOne('http://localhost:8080/api/v1/address?cep=12345678')
      .flush(null, { status: 500, statusText: 'Internal Server Error' });
  });

  it('does not propagate a remote message from a server failure', () => {
    const response: NotificationMessagesResponse = {
      succeeded: false,
      message: 'Stack trace: internal database host',
      errors: [{ key: 'internal', message: 'Sensitive server detail' }],
    };

    service.query('12345678').subscribe({
      next: () => expect.unreachable('A consulta deveria falhar para erro interno.'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(CepApiError);
        expect((error as CepApiError).message).toBe(
          'Não foi possível consultar agora. Tente novamente.',
        );
      },
    });

    httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678').flush(response, {
      status: 500,
      statusText: 'Internal Server Error',
    });
  });

  it('rejects malformed successful responses as a service failure', () => {
    service.query('12345678').subscribe({
      next: () => expect.unreachable('Uma resposta malformada não pode ser tratada como sucesso.'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(CepApiError);
        expect((error as CepApiError).kind).toBe('service-failure');
      },
    });

    httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678').flush({
      succeeded: true,
      message: 'OK',
      data: {},
    });
  });

  it('rejects a partial address contract even when the response CEP is present', () => {
    service.query('12345678').subscribe({
      next: () => expect.unreachable('Uma resposta parcial não pode ser tratada como sucesso.'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(CepApiError);
        expect((error as CepApiError).kind).toBe('service-failure');
      },
    });

    httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678').flush({
      succeeded: true,
      message: 'OK',
      data: { cep: '12345678' },
    });
  });

  it('rejects an address whose response CEP is invalid or differs from the requested CEP', () => {
    const invalidCepData = {
      cep: '123',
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

    service.query('12345678').subscribe({
      next: () => expect.unreachable('Um CEP de resposta inválido não pode ter sucesso.'),
      error: (error: unknown) => expect(error).toBeInstanceOf(CepApiError),
    });
    httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678').flush({
      succeeded: true,
      message: 'OK',
      data: invalidCepData,
    });

    service.query('12345678').subscribe({
      next: () => expect.unreachable('Uma resposta de outro CEP não pode ter sucesso.'),
      error: (error: unknown) => expect(error).toBeInstanceOf(CepApiError),
    });
    httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678').flush({
      succeeded: true,
      message: 'OK',
      data: { ...invalidCepData, cep: '87654321' },
    });
  });

  it('does not propagate remote messages for an invalid HTTP 200 contract', () => {
    const response: NotificationMessagesResponse = {
      succeeded: false,
      message: 'A consulta não pôde ser concluída.',
      errors: [{ key: 'cep', message: 'Falha ao consultar o CEP informado.' }],
    };

    service.query('12345678').subscribe({
      next: () => expect.unreachable('Uma resposta com succeeded false não pode ter sucesso.'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(CepApiError);
        expect((error as CepApiError).kind).toBe('service-failure');
        expect((error as CepApiError).message).toBe(
          'Não foi possível consultar agora. Tente novamente.',
        );
      },
    });

    httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678').flush(response);
  });

  it('does not trust a remote error envelope marked as succeeded', () => {
    service.query('12345678').subscribe({
      next: () => expect.unreachable('Uma resposta HTTP de erro não pode ter sucesso.'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(CepApiError);
        expect((error as CepApiError).message).toBe(
          'Não encontramos um endereço para este CEP. Confira os números e tente novamente.',
        );
      },
    });

    httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678').flush(
      {
        succeeded: true,
        message: 'Mensagem remota não confiável.',
        errors: [{ key: 'cep', message: 'Não propagar.' }],
      },
      { status: 404, statusText: 'Not Found' },
    );
  });

  it('uses the first valid error message even when a later item is malformed', () => {
    service.query('12345678').subscribe({
      next: () => expect.unreachable('A consulta deveria falhar para Bad Request.'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(CepApiError);
        expect((error as CepApiError).message).toBe('Primeira mensagem acionável.');
      },
    });

    httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678').flush(
      {
        succeeded: false,
        message: 'Fallback do envelope.',
        errors: [
          { key: 'cep', message: 'Primeira mensagem acionável.' },
          { key: 'cep', message: 42 },
        ],
      },
      { status: 400, statusText: 'Bad Request' },
    );
  });

  it('rejects a successful response whose CEP contains only whitespace', () => {
    service.query('12345678').subscribe({
      next: () => expect.unreachable('Um CEP em branco não pode ser tratado como sucesso.'),
      error: (error: unknown) => {
        expect(error).toBeInstanceOf(CepApiError);
        expect((error as CepApiError).kind).toBe('service-failure');
      },
    });

    httpTesting.expectOne('http://localhost:8080/api/v1/address?cep=12345678').flush({
      succeeded: true,
      message: 'OK',
      data: { cep: '   ' },
    });
  });
});
