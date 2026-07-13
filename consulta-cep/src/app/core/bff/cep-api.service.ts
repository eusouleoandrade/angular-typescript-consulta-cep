import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { isCepValid, normalizeCep } from '../../shared/utils/cep.utils';
import type { AddressData, GetAddressResponse } from './bff.types';

interface ValidatedNotificationEnvelope {
  succeeded: false;
  message: string;
  errors: unknown[];
}

export type CepApiErrorKind = 'validation' | 'not-found' | 'service-failure';

export class CepApiError extends Error {
  constructor(
    message: string,
    readonly kind: CepApiErrorKind,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'CepApiError';
  }
}

@Injectable({ providedIn: 'root' })
export class CepApiService {
  private readonly http = inject(HttpClient);

  query(rawCep: string): Observable<AddressData> {
    const cep = normalizeCep(rawCep);

    if (!isCepValid(cep)) {
      return throwError(() => new CepApiError('Informe um CEP com oito dígitos.', 'validation'));
    }

    return this.http
      .get<GetAddressResponse>(`${environment.bffBaseUrl}/api/v1/address`, { params: { cep } })
      .pipe(
        map((response) => {
          if (!isSuccessfulResponse(response, cep)) {
            throw toContractError();
          }

          return response.data;
        }),
        catchError((error: unknown) => {
          if (error instanceof CepApiError) {
            return throwError(() => error);
          }

          return throwError(() => toCepApiError(error));
        }),
      );
  }
}

function isSuccessfulResponse(
  response: unknown,
  requestedCep: string,
): response is GetAddressResponse {
  if (!isRecord(response) || response['succeeded'] !== true || !isRecord(response['data'])) {
    return false;
  }

  const data = response['data'];
  const stringFields: ReadonlyArray<keyof AddressData> = [
    'cep',
    'logradouro',
    'complemento',
    'bairro',
    'localidade',
    'uf',
    'ibge',
    'gia',
    'ddd',
    'siafi',
  ];

  if (!stringFields.every((field) => typeof data[field] === 'string')) {
    return false;
  }

  const responseCep = normalizeCep(data['cep'] as string);
  return isCepValid(responseCep) && responseCep === requestedCep;
}

function toContractError(): CepApiError {
  return new CepApiError(fallbackMessage(0), 'service-failure');
}

function toCepApiError(error: unknown): CepApiError {
  if (!(error instanceof HttpErrorResponse)) {
    return new CepApiError(fallbackMessage(0), 'service-failure');
  }

  const response = isNotificationMessagesResponse(error.error) ? error.error : undefined;
  const fallback = fallbackMessage(error.status);
  const canUseRemoteMessage = error.status === 400 || error.status === 404;
  const message =
    response && canUseRemoteMessage ? preferredResponseMessage(response, fallback) : fallback;
  const kind: CepApiErrorKind = error.status === 404 ? 'not-found' : 'service-failure';

  return new CepApiError(message, kind, error.status);
}

function isNotificationMessagesResponse(value: unknown): value is ValidatedNotificationEnvelope {
  return (
    isRecord(value) &&
    value['succeeded'] === false &&
    typeof value['message'] === 'string' &&
    Array.isArray(value['errors'])
  );
}

function isNotificationMessage(value: unknown): value is { key: string; message: string } {
  return (
    isRecord(value) && typeof value['key'] === 'string' && typeof value['message'] === 'string'
  );
}

function preferredResponseMessage(
  response: ValidatedNotificationEnvelope,
  fallback: string,
): string {
  const firstError = response.errors[0];
  const firstErrorMessage = isNotificationMessage(firstError)
    ? firstError.message.trim()
    : undefined;

  if (firstErrorMessage) {
    return firstErrorMessage;
  }

  return response.message.trim() || fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function fallbackMessage(status: number): string {
  if (status === 404) {
    return 'Não encontramos um endereço para este CEP. Confira os números e tente novamente.';
  }

  return 'Não foi possível consultar agora. Tente novamente.';
}
