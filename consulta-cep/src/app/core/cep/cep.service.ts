import { Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, Subject, catchError, finalize, switchMap, tap } from 'rxjs';
import { CepApiError, CepApiService } from '../bff/cep-api.service';
import { isCepValid, normalizeCep } from '../../shared/utils/cep.utils';
import type { QueryState } from './cep.model';

type QueryCommand = { kind: 'query'; cep: string; operationId: number };
type ResetCommand = { kind: 'reset' };
type CepCommand = QueryCommand | ResetCommand;

const VALIDATION_MESSAGE = 'Digite um CEP com 8 números.';
const SERVICE_FAILURE_MESSAGE = 'Não foi possível consultar agora. Tente novamente.';

@Injectable({ providedIn: 'root' })
export class CepService {
  private readonly api = inject(CepApiService);
  private readonly state = signal<QueryState>({ kind: 'idle' });
  private readonly commands = new Subject<CepCommand>();
  private activeCep?: string;
  private currentOperationId = 0;

  readonly queryState = this.state.asReadonly();

  constructor() {
    this.commands
      .pipe(
        switchMap((command) => {
          if (command.kind === 'reset') {
            return EMPTY;
          }

          return this.api.query(command.cep).pipe(
            tap((data) => {
              if (command.operationId === this.currentOperationId) {
                this.state.set({ kind: 'success', data });
              }
            }),
            catchError((error: unknown) => {
              if (command.operationId === this.currentOperationId) {
                this.state.set(toErrorState(error));
              }

              return EMPTY;
            }),
            finalize(() => {
              if (command.operationId === this.currentOperationId) {
                this.activeCep = undefined;
              }
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  submit(rawCep: string): void {
    const cep = normalizeCep(rawCep);

    if (!isCepValid(cep)) {
      this.cancelActiveRequest();
      this.state.set({ kind: 'error', errorKind: 'validation', message: VALIDATION_MESSAGE });
      return;
    }

    if (this.activeCep === cep) {
      return;
    }

    const operationId = ++this.currentOperationId;
    this.activeCep = cep;
    this.state.set({ kind: 'loading' });
    this.commands.next({ kind: 'query', cep, operationId });
  }

  reset(): void {
    this.cancelActiveRequest();
    this.state.set({ kind: 'idle' });
  }

  private cancelActiveRequest(): void {
    this.currentOperationId += 1;
    this.activeCep = undefined;
    this.commands.next({ kind: 'reset' });
  }
}

function toErrorState(error: unknown): QueryState {
  if (error instanceof CepApiError) {
    return { kind: 'error', errorKind: error.kind, message: error.message };
  }

  return {
    kind: 'error',
    errorKind: 'service-failure',
    message: SERVICE_FAILURE_MESSAGE,
  };
}
