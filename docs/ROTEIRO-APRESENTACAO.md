# Roteiro sugerido para o vídeo

Duração sugerida: 4 a 6 minutos.

1. Apresente o nome do projeto e explique que a API escolhida foi a API de Localidades do IBGE, pois ela fornece municípios e códigos oficiais.
2. Abra o aplicativo e mostre a tela inicial.
3. Toque em "Usar minha localização" e explique a permissão de GPS. Mostre latitude e longitude.
4. Mostre o município sugerido e o código IBGE. Demonstre também a pesquisa manual.
5. Selecione o município e salve. Explique que o aplicativo envia os dados ao backend por POST.
6. Abra a tela "Locais salvos" e mostre os registros que foram recuperados pela rota GET.
7. Mostre brevemente a estrutura dos arquivos do React Native e o serviço que consulta a API do IBGE.
8. Abra backend/server.js e explique as rotas POST e GET e a persistência com SQLite.
9. Finalize mostrando os dois repositórios públicos na plataforma GitHub.

Antes de gravar, inicie o backend e o app, configure EXPO_PUBLIC_API_URL corretamente e faça ao menos um registro real para que a tela de histórico não apareça vazia.
