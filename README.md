# Vitrine BFMIDI

Site estático de https://bfmidi.com.br, em português. Visual de 23/dez/2026, escolhido pelo dono entre três amostras ("Cinza", com o site da Morningstar como referência): estúdio cinza, letra fina, poucas palavras, uma cor só. O que havia antes está no histórico do git.

## Onde fica cada coisa

| Arquivo | O quê |
|---|---|
| `js/content.js` | **Todo o texto**, os modelos, preços, links, vídeos e novidades. Quem edita copy mexe só aqui. |
| `js/modelo.js` | Monta a página de um modelo (`#8sw`, `#loop`…). |
| `js/main.js` | Monta as outras páginas, o menu, o rodapé e cuida dos endereços. |
| `index.html` | A casca e a página **Apps**, que fica escrita aqui (ver abaixo). |
| `js/apps.js` | Põe no alto da lista de Apps o aparelho de quem está vendo. |
| `css/site.css` | Todo o visual. |
| `assets/fotos/` | Fotos dos modelos, geradas por `scripts/fotos/cinza/fotos.py`. |
| `scripts/build.cjs` | Confere tudo e copia o site para `dist/`. |

`setlist/`, `backup-view/`, `monitor-midi/` e `bfview/` são páginas próprias, com estilo próprio; `setlist/` é gerada por `node webApp/build_setlist_site.mjs` na raiz do projeto.

## Endereços

`#inicio` (ou vazio), `#controladoras`, `#comparar`, `#comprar`, `#apps`, `#suporte` e um por modelo: `#8sw`, `#6sw`, `#nano`, `#micro`, `#4sw`, `#loop`, com os trechos `/info`, `/conects` e `/comprar`. Os antigos continuam valendo (`#8sw/apps`, `#8sw/downloads`, `#manual`, `#8sw/loja`…): tabela `ALIAS` no `main.js`.

## Tarefas comuns

- **Preço:** `price` do modelo, no `content.js`.
- **4SW Start ou Mini Loop à venda:** ponha `store` (o link da loja) no modelo; o preço já está lá. Sem `store` não há botão de compra, e sem `price` ele mostra "Em breve".
- **Novidade:** um item no alto de `news` (aparecem quatro, na página Suporte).
- **Vídeo:** um item em `videos` e a miniatura em `assets/news/yt-<id>.webp` (640×360). Aparecem na página Suporte.
- **Pergunta frequente:** `home.faq`, no `content.js`.
- **Modelo novo:** um item no fim de `models` e as fotos. O `build.cjs` diz o que faltar.
- **Fotos:** `python scripts/fotos/cinza/fotos.py [filtro] [--prova]` monta a cena no Blender com os modelos de `marketing/KIT_VIDEO/01_CONTROLADORA_3D/` e grava em `assets/fotos/`. Cada modelo tem cinco: `-capa` (a abertura), `-cel` (a mesma no celular), `-topo` (os cartões), `-perto` e `-traseira`. As telas soltas (`tela-preset-6` etc.) saem do `telas.mjs` e as capturas do app passam pelo `so_azul.py`, na mesma pasta. O `scripts/fotos/gerar.mjs` é do visual anterior.
- **Conexões:** `rear.at`, no `content.js`, diz onde cada porta está na `-traseira` (em %). Mudou a câmera da cena, mude os números.
- **App OBD do rodapé:** troque `obd/bfx-obd.apk`.

## Regras do visual

- Uma cor só, o azul: botão, link e o que está aceso nas fotos. LED, tela e imagem do app de outra cor não entram.
- Toda foto é da mesma cena: papel cinza, luz do alto à esquerda, sombra para a direita. Nada de recorte com sombra desenhada.
- **Pintura da caixa:** copiada de fotos de perto da caixa real (dezembro de 2026). É preto acetinado de uma cor só, e a textura é relevo, com ondas de uns 0,3 mm que aparecem pelo brilho de uma luz rasante vinda de trás. Não ponha pontos claros na cor: fica com cara de ruído. No `cenas.json`: `caixa` é a claridade da cor, `relevo` e `onda` são a altura e a finura da textura, `rugosidade` é o acetinado. Clareou o fundo de um `-cel` ou de um `cartao-`? Acerte o degradê do mesmo tom no `site.css` (celular) e confira o contraste do texto.
- As fotos de cartão (`-topo`) estão na mesma escala entre si, e os seis da `linha` também. Não corte uma mais que a outra.
- Letra: Albert Sans, do Google Fonts, fina (300) nos títulos. Sem ela a página abre com a letra do sistema.
- A etiqueta preta (`.tag`) é só para o nome impresso de uma porta.
- Sem animação além da troca de cor dos botões.
- Escreva "Wi‑Fi" com o hífen que não quebra (U+2011); o `build.cjs` cobra.
- O Mini Loop não é controladora (`kind: 'loop'`): fica fora da Comparar. Não o chame de "looper".

## Apps e o instalador do Windows

A página Apps fica no `index.html` porque `COMMANDs/AVANCADOS/build_windows_installer_cloud.sh` troca nele o link `assets/apps/BFMiDi-Editor-…-Setup.exe` e o texto `Setup.exe · N,N MB`. Os dois precisam continuar no HTML. `?plataforma=web|windows|mac|ios|android` escolhe o aparelho em destaque (links de suporte).

O editor online (https) só fala com a controladora pelo cabo USB, no Chrome ou Edge: não prometa Wi‑Fi nele.

## Conferir, ver e publicar

- Conferir: `node scripts/build.cjs`.
- Mudou `css/` ou `js/`? Troque o `?v=` no `index.html`, para o navegador de quem já visitou baixar o novo.
- Ver no computador: `servidor_local.bat`.
- Publicar: `SUBIR_SITE_GITHUB.bat` (Windows) ou `SUBIR_SITE_GITHUB.command` (Mac). Só validar: `SUBIR_SITE_GITHUB.bat --verificar`.

Sem uso, guardadas de propósito: `assets/*-frente*`, `*-hero*`, `*-top*`, `*-rear*`, `*-gallery-*`, `*-thumb*`, `assets/port-*`, `assets/news/dez-*`, `assets/news/minimalista.webp`, as miniaturas `yt-*` de vídeos que saíram da lista, `assets/apps/icon-*` e `assets/apps/editor-*` (em uso só as `-cinza`) e, em `assets/fotos/`, `*-hero*`, `*-saidas*`, `*-preset*` e `*-live*` dos outros modelos, `4sw-led*`, `loop-logo*` e `loop-presets*`. Nenhuma página as baixa.
