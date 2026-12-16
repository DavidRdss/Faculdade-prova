# Como publicar o backend em um segundo repositório

O código do backend está na pasta backend/ deste projeto. A integração disponível nesta tarefa permite atualizar o repositório atual, mas não criar outro repositório GitHub pela conexão. Para entregar os dois links exigidos pela atividade, faça esta etapa uma vez:

1. No GitHub, crie um repositório público chamado Faculdade-prova-backend, sem README, licença ou .gitignore inicial.
2. No computador, abra um terminal e clone este projeto:

    git clone https://github.com/DavidRdss/Faculdade-prova.git
    cd Faculdade-prova

3. Separe o histórico da pasta backend e envie para o repositório novo:

    git subtree split --prefix=backend -b backend-only
    git push https://github.com/DavidRdss/Faculdade-prova-backend.git backend-only:main

4. Confira se o README.md, o package.json e o server.js aparecem na raiz do novo repositório.

O repositório do aplicativo continuará sendo:
https://github.com/DavidRdss/Faculdade-prova

O repositório do backend, depois de criado, será:
https://github.com/DavidRdss/Faculdade-prova-backend
