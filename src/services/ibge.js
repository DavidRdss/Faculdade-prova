import { IBGE_API_URL } from '../config';

let municipiosCache = null;

function normalizar(texto = '') {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

// A resposta do IBGE contém a UF dentro da hierarquia regional do município.
export function obterUF(municipio) {
  return (
    municipio?.microrregiao?.mesorregiao?.UF?.sigla ||
    municipio?.['regiao-imediata']?.['regiao-intermediaria']?.UF?.sigla ||
    ''
  );
}

function obterNomeUF(municipio) {
  return (
    municipio?.microrregiao?.mesorregiao?.UF?.nome ||
    municipio?.['regiao-imediata']?.['regiao-intermediaria']?.UF?.nome ||
    ''
  );
}

export async function buscarMunicipios() {
  if (municipiosCache) return municipiosCache;

  // O endpoint retorna a lista nacional completa. O limite evita spinner infinito
  // quando a rede do celular ou o serviço público não responde.
  const controller = new AbortController();
  const temporizador = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(
      IBGE_API_URL + '/municipios?orderBy=nome',
      { signal: controller.signal }
    );

    if (!response.ok) {
      throw new Error('Não foi possível consultar os municípios no IBGE.');
    }

    municipiosCache = await response.json();
    return municipiosCache;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('A consulta ao IBGE demorou mais de 20 segundos. Verifique a internet e tente novamente.');
    }
    throw error;
  } finally {
    clearTimeout(temporizador);
  }
}

export async function pesquisarMunicipios(termo, uf = '') {
  const municipios = await buscarMunicipios();
  const busca = normalizar(termo);
  const ufBusca = normalizar(uf);

  if (!busca) return [];

  return municipios
    .filter((municipio) => {
      const nomeConfere = normalizar(municipio.nome).includes(busca);
      const siglaUF = normalizar(obterUF(municipio));
      const nomeUF = normalizar(obterNomeUF(municipio));
      const ufConfere =
        !ufBusca || siglaUF === ufBusca || nomeUF === ufBusca;
      return nomeConfere && ufConfere;
    })
    .slice(0, 20)
    .map((municipio) => ({
      id: municipio.id,
      nome: municipio.nome,
      uf: obterUF(municipio),
    }));
}

export async function localizarMunicipio(nome, uf = '') {
  const municipios = await pesquisarMunicipios(nome, uf);
  const nomeNormalizado = normalizar(nome);

  return (
    municipios.find(
      (municipio) => normalizar(municipio.nome) === nomeNormalizado
    ) || null
  );
}
