# Portfólio — Lucas Marçal

Portfólio profissional estático desenvolvido com HTML, CSS e JavaScript.

## Estrutura

- `index.html`: conteúdo e estrutura da página.
- `css/style.css`: identidade visual e responsividade.
- `js/script.js`: renderização e cadastro local de projetos.
- `assets/images/`: pasta para imagens do portfólio.

## Como visualizar

Abra `index.html` no navegador. Para desenvolvimento, também pode usar a extensão Live Server do VS Code.

## Personalização antes de publicar

1. Revise o texto de apresentação e experiência no `index.html`.
2. Ajuste as competências para refletir seu domínio real.
3. No `js/script.js`, altere os links `profileLinks` para seu LinkedIn, GitHub e e-mail.
4. Edite os projetos de exemplo em `initialProjects` ou remova os que não deseja exibir.
5. Adicione imagens em `assets/images/` e use caminhos relativos no campo de imagem, por exemplo `assets/images/projeto-dhcp.png`.

## Cadastro de projetos: limite desta primeira versão

O formulário usa `localStorage` do navegador. Isso significa que os projetos cadastrados são armazenados somente no navegador e dispositivo em que foram incluídos. Eles não são enviados ao GitHub e não aparecem automaticamente para outros visitantes.

Para publicar novos projetos para todos, edite `initialProjects` no `js/script.js`, envie as alterações ao GitHub e publique novamente. Uma próxima versão pode integrar um banco de dados e autenticação para cadastro online.

## Publicar no GitHub Pages

1. Envie todos os arquivos e pastas deste projeto para a raiz do repositório `portfolio`.
2. No GitHub, abra **Settings > Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**.
4. Escolha a branch `main` e a pasta `/(root)`.
5. Clique em **Save** e aguarde a publicação.
6. O endereço será semelhante a `https://SEU-USUARIO.github.io/portfolio/`.
