// Endereco local do computador que esta executando o backend.
// Para celular fisico, computador e celular precisam estar na mesma rede Wi-Fi.
// Se o IP do computador mudar, atualize esta linha.
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://192.168.2.94:3000/api';

export const IBGE_API_URL =
  'https://servicodados.ibge.gov.br/api/v1/localidades';
