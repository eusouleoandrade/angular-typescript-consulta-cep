export interface AddressData {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge: string;
  gia: string;
  ddd: string;
  siafi: string;
}

export interface GetAddressResponse {
  succeeded: boolean;
  message: string;
  data: AddressData;
}

export interface NotificationMessage {
  key: string;
  message: string;
}

export interface NotificationMessagesResponse {
  succeeded: boolean;
  message: string;
  errors: NotificationMessage[];
}
