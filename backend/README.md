# Backend - Município em Foco

API REST simples em Node.js, Express e SQLite. O servidor persiste a relação entre as coordenadas do aparelho e o município selecionado a partir da consulta ao IBGE.

## Requisitos

- Node.js 20 ou superior
- npm

## Instalação e execução

1. Entre na pasta backend.
2. Instale as dependências com \`npm install\`.
3. Copie \`.env.example\` para \`.env\` (opcional; a porta padrão é 3000).
4. Inicie com \`npm run dev\` ou \`npm start\`.

O arquivo SQLite é criado automaticamente em \`backend/data/locations.db\`. A pasta e o banco não são enviados ao Git.

## Rotas

### GET /health

Verifica se o servidor está ativo.

### POST /api/locations

Salva uma localização.

Exemplo de corpo JSON:

    {
      "latitude": -8.0476,
      "longitude": -34.8770,
      "municipio_id": 2611606,
      "municipio_nome": "Recife",
      "uf": "PE",
      "endereco": "Boa Viagem"
    }

Resposta: HTTP 201 com o registro salvo.

### GET /api/locations?limit=50

Lista os registros mais recentes. O limite aceito é de 1 a 100 itens.

## Persistência

Os dados são guardados na tabela \`locations\`, em SQLite. O banco é criado na primeira execução e continua disponível após reiniciar o servidor.
