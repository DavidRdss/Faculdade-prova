# Município em Foco

Projeto individual de React Native para consultar municípios do Brasil na API de Localidades do IBGE, capturar a localização do aparelho e salvar a relação entre coordenadas e município em um backend com SQLite.

## 1. API escolhida

Foi escolhida a **API de Localidades do IBGE**, especificamente o endpoint:

    https://servicodados.ibge.gov.br/api/v1/localidades/municipios

A API fornece os municípios e seus códigos oficiais. Ela é adequada ao aplicativo porque permite comparar a cidade identificada pelo serviço de geolocalização com uma fonte pública nacional e guardar o código IBGE junto das coordenadas.

Documentação: https://servicodados.ibge.gov.br/api/docs/localidades

## 2. Funcionalidades

- Navegação entre a tela inicial e o histórico com React Navigation.
- Solicitação de permissão de localização durante o uso do aplicativo.
- Captura de latitude e longitude com Expo Location.
- Consulta de municípios e códigos oficiais na API do IBGE.
- Pesquisa manual para quando o nome obtido pelo GPS não corresponder exatamente ao cadastro do IBGE.
- Envio dos dados para o backend por uma rota POST.
- Consulta dos registros persistidos por uma rota GET.

## 3. Estrutura do projeto

    .
    ├── App.js
    ├── app.json
    ├── package.json
    ├── src/
    │   ├── config.js
    │   ├── screens/
    │   │   ├── HomeScreen.js
    │   │   └── HistoryScreen.js
    │   └── services/
    │       ├── backend.js
    │       └── ibge.js
    └── backend/
        ├── server.js
        ├── package.json
        ├── .env.example
        └── README.md

## 4. Como executar

### Backend

Abra um terminal na pasta \`backend\` e execute:

    npm install
    npm run dev

O servidor inicia na porta 3000. Para testar, abra:

    http://localhost:3000/health

A API do backend fica em \`http://localhost:3000/api\`.

### Aplicativo

Na raiz do projeto, instale as dependências:

    npm install
    npx expo install expo-location react-native-screens react-native-safe-area-context

Configure o endereço do backend na variável \`EXPO_PUBLIC_API_URL\`. O arquivo \`.env.example\` contém um exemplo para o emulador Android. No iOS Simulator, use \`http://localhost:3000/api\`. Em um aparelho físico, use o IP local do computador na mesma rede Wi-Fi.

Inicie o projeto:

    npx expo start

Abra o aplicativo no emulador ou dispositivo compatível. A primeira utilização solicita permissão de localização.

## 5. Rotas do backend

| Método | Rota | Função |
|---|---|---|
| GET | /health | Verificar se o servidor está ativo |
| POST | /api/locations | Salvar coordenadas e município |
| GET | /api/locations | Consultar o histórico |

O banco SQLite é criado automaticamente em \`backend/data/locations.db\`.

## 6. Observações

A geolocalização reversa retorna uma sugestão de cidade e estado; a confirmação do município é feita com os dados do IBGE. O usuário pode pesquisar e selecionar o município manualmente, evitando tratar a resposta do GPS como um dado oficial do IBGE.

Para entregar a atividade, preencha seu nome completo na plataforma da faculdade, publique o backend em um segundo repositório público (a pasta \`backend\` já contém os arquivos necessários para isso) e grave o vídeo de demonstração. O roteiro sugerido está em \`docs/ROTEIRO-APRESENTACAO.md\`.
