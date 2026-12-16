# Município em Foco

Aplicativo mobile desenvolvido com React Native e Expo SDK 58 para consultar municípios do Brasil na API de Localidades do IBGE, capturar a localização do aparelho e salvar a relação entre coordenadas e município em um backend com SQLite.

## 1. API escolhida

Foi escolhida a **API de Localidades do IBGE**, especificamente o endpoint:

    https://servicodados.ibge.gov.br/api/v1/localidades/municipios

A API fornece os municípios e seus códigos oficiais. Ela permite comparar a cidade identificada pelo serviço de geolocalização com uma fonte pública nacional e guardar o código IBGE junto das coordenadas.

Documentação: https://servicodados.ibge.gov.br/api/docs/localidades

## 2. Funcionalidades

- Navegação entre a tela inicial e o histórico com React Navigation.
- Solicitação de permissão de localização durante o uso do aplicativo.
- Captura de latitude e longitude com Expo Location.
- Consulta de municípios e códigos oficiais na API do IBGE.
- Pesquisa manual para quando o nome obtido pelo GPS não corresponder ao cadastro do IBGE.
- Envio dos dados para o backend por uma rota POST.
- Consulta dos registros persistidos por uma rota GET.

## 3. Estrutura do aplicativo

    .
    ├── App.js
    ├── app.json
    ├── package.json
    ├── .env.example
    ├── src/
    │   ├── config.js
    │   ├── screens/
    │   │   ├── HomeScreen.js
    │   │   └── HistoryScreen.js
    │   └── services/
    │       ├── backend.js
    │       └── ibge.js
    └── docs/
        ├── ROTEIRO-APRESENTACAO.md
        └── SEPARAR-BACKEND.md

## 4. Como executar

### Requisitos

- Node.js 22.13 ou superior (requisito do Expo SDK 58).
- npm.
- Android Studio/emulador ou um dispositivo compatível com Expo Go para SDK 58.

### Backend

Clone o segundo repositório público:

    git clone https://github.com/DavidRdss/Faculdade-prova-2.git
    cd Faculdade-prova-2
    npm install
    npm run dev

O backend também possui verificações automáticas. Na pasta do segundo repositório, execute `npm run check` e `npm test` para validar a sintaxe e as rotas.

O servidor inicia na porta 3000. Para verificar se está ativo, abra:

    http://localhost:3000/health

### Aplicativo

Clone o repositório do app e instale as dependências:

    git clone https://github.com/DavidRdss/Faculdade-prova.git
    cd Faculdade-prova
    npm install
    npx expo install --check

O arquivo src/config.js já está configurado para o endereço local que apareceu no teu Expo: http://192.168.2.94:3000/api. Assim, não precisas criar o .env para este teste inicial. O celular e o computador precisam estar na mesma rede Wi-Fi. Se o IP do computador mudar, atualize a URL em src/config.js. Também podes sobrescrever o endereço usando EXPO_PUBLIC_API_URL no arquivo .env.

Inicie o projeto:

    npx expo start

A primeira utilização solicita permissão de localização.

### Problema de compatibilidade do Expo Go

Este projeto usa Expo SDK 58. O Expo Go instalado no celular precisa ser compatível com o SDK 58. Se aparecer a mensagem de incompatibilidade, confira a versão efetivamente instalada no computador com:

    npm ls expo react-native expo-location

A documentação oficial de versões do Expo informa a combinação de React Native e React esperada por cada SDK: https://docs.expo.dev/versions/latest/

## 5. Rotas do backend

| Método | Rota | Função |
|---|---|---|
| GET | /health | Verificar se o servidor está ativo |
| POST | /api/locations | Salvar coordenadas e município |
| GET | /api/locations | Consultar o histórico |

O banco SQLite é criado automaticamente no backend em data/locations.db.

## 6. Repositórios e entrega

- **Aplicativo React Native:** https://github.com/DavidRdss/Faculdade-prova
- **Backend Node.js:** https://github.com/DavidRdss/Faculdade-prova-2

A pasta backend/ ainda permanece neste repositório como cópia de apoio. A versão independente do servidor e seu README estão no segundo link.

Para concluir a entrega, preencha seu nome completo na plataforma da faculdade e grave o vídeo de demonstração. O roteiro sugerido está em docs/ROTEIRO-APRESENTACAO.md.
