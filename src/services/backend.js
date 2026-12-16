import { API_URL } from '../config';

async function tratarResposta(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Não foi possível concluir a operação.');
  }

  return data;
}

export async function salvarLocal(payload) {
  const response = await fetch(API_URL + '/locations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  return tratarResposta(response);
}

export async function buscarHistorico() {
  const response = await fetch(API_URL + '/locations?limit=50');
  const data = await tratarResposta(response);
  return data.registros || [];
}
