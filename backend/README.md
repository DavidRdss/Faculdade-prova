# Backend - Município em Foco

API REST em Node.js, Express e SQLite. O servidor armazena a relação entre as coordenadas do aparelho e o município selecionado a partir da consulta ao IBGE.

A versão publicada para a entrega está em:
https://github.com/DavidRdss/Faculdade-prova-2

## Requisitos

- Node.js 20 ou superior
- npm

## Instalação e execução

Entre na pasta deste backend ou clone o repositório próprio:

    git clone https://github.com/DavidRdss/Faculdade-prova-2.git
    cd Faculdade-prova-2
    npm install
    npm run dev

O arquivo SQLite é criado automaticamente em data/locations.db. A porta padrão é 3000.

## Rotas

- GET /health: verifica se o servidor está ativo.
- POST /api/locations: salva coordenadas, código IBGE, nome e UF do município.
- GET /api/locations?limit=50: lista os registros mais recentes.

Exemplo de corpo para POST:

    {
      "latitude": -8.0476,
      "longitude": -34.8770,
      "municipio_id": 2611606,
      "municipio_nome": "Recife",
      "uf": "PE",
      "endereco": "Boa Viagem"
    }

O banco é local e persistente. Ele é criado na primeira execução e não é enviado ao Git.
