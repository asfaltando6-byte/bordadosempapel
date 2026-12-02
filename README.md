# Bordados de Fé

Site de bordados católicos em papel. Montserrat, paleta azul mariano e dourado, amostras com carrossel contínuo, quatro bônus, ofertas e layout responsivo.

## Executar

Requisito: Node.js. Sem dependências.

```sh
node preview.cjs
```

Acesse http://127.0.0.1:4173.

## Publicar na Vercel

Framework Preset: Other. Sem comando de build. Output Directory: `dist`.

## Arquivos

- `dist/index.html`: estrutura e textos.
- `dist/style.css`: estilos e responsividade.
- `dist/app.js`: amostras, bônus e modal de compra.
- `dist/assets`: imagens utilizadas na página.
- `preview.cjs`: servidor local.

## Pendências

Quantidades, preços e valores sugeridos dos bônus são propostas para revisão. Imagens ilustrativas. Os PDFs do produto não fazem parte deste projeto.

## Atualização de conversão e desempenho

Checkouts Cakto conectados: Essencial R$ 9,90 e Completo R$ 19,90. Meta Pixel `1000784222921167` configurado na hero para enviar apenas um `PageView` no carregamento; configuração automática de eventos desativada no código. Não há eventos de clique ou compra nesta página.

Mockup otimizado em WebP. Amostras e bônus também em WebP. Montserrat variável hospedada localmente, com licença em `dist/assets/fonts/OFL.txt`. Conteúdo abaixo da primeira tela usa renderização adiada pelo navegador.

Validar links, arquivos e configuração de evento:

```sh
node check-site.cjs
```
