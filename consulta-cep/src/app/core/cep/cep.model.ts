import type { AddressData } from '../bff/bff.types';

export type ErrorKind = 'validation' | 'not-found' | 'service-failure';

export type QueryState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'success'; data: AddressData }
  | { kind: 'error'; errorKind: ErrorKind; message: string };
