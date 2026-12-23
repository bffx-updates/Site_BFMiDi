# Vitrine BFMIDI

Site estático de https://bfmidi.com.br, em português. Refeito em 22/dez/2026 (clareza e design limpo): página branca, uma folha de estilo, uma fonte de texto. O que havia antes está no histórico do git.

## Onde fica cada coisa

| Arquivo | O quê |
|---|---|
| `js/content.js` | **Todo o texto**, os modelos, preços, links, vídeos e novidades. Quem edita copy mexe só aqui. |
| `js/modelo.js` | Monta a página de um modelo (`#8sw`, `#loop`…). |
| `js/main.js` | Monta as outras páginas, o menu, o rodapé e cuida dos endereços. |
| `index.html` | A casca e a página **Apps**, que fica escrita aqui (ver abaixo). |
| `js/apps.js` | Põe no alto da lista de Apps o aparelho de quem está vendo. |
| `css/site.css` | Todo o visual. |
| `assets/fotos/` | Fotos dos modelos, geradas por `scripts/fotos/gerar.mjs`. |
| `scripts/build.cjs` | Confere tudo e copia o site para `dist/`. |

`setlist/`, `backup-view/`, `monitor-midi/` e `bfview/` são páginas próprias, com estilo próprio; `setlist/` é gerada por `node webApp/build_setlist_site.mjs` na raiz do projeto.

## Endereços

`#inicio` (ou vazio), `#controladoras`, `#comparar`, `#comprar`, `#apps`, `#suporte` e um por modelo: `#8sw`, `#6sw`, `#nano`, `#micro`, `#4sw`, `#loop`, com os trechos `/info`, `/conects` e `/comprar`. Os antigos continuam valendo (`#8sw/apps`, `#8sw/downloads`, `#manual`, `#8sw/loja`…): tabela `ALIAS` no `main.js`.

## Tarefas comuns

- **Preço:** `price` do modelo, no `content.js`.
- **4SW Start ou Mini Loop à venda:** ponha `price` e `store` no modelo. Sem `price` ele mostra "Em breve" e não tem botão de compra.
- **Novidade:** um item no alto de `news` (aparecem quatro).
- **Vídeo:** um item em `videos` e a miniatura em `assets/news/yt-<id>.webp` (640×360).
- **Modelo novo:** um item no fim de `models` e as fotos. O `build.cjs` diz o que faltar.
- **Fotos:** `node scripts/fotos/gerar.mjs [filtro]`, a partir do estúdio 3D em `marketing/KIT_VIDEO/01_CONTROLADORA_3D/` (a 6SW+ e a MICRO S3 usam `scripts/fotos/origem/`). Saem com fundo transparente e só a sombra de contato, em 1600 e 800 px. A luz do fundo branco é a tabela `CLARO` do `estudio.mjs`: quatro luzes de estúdio somadas à foto, feitas no Blender pelo `luzes.py` e guardadas em `luzes/` (as que o kit já tem saem do kit). Foto escura ou clara demais se acerta ali, sem abrir o Blender. Mudou o ângulo da `traseira`? Refaça os pontos de `rear.at`.
- **App OBD do rodapé:** troque `obd/bfx-obd.apk`.

## Regras do visual

- O azul é só para link, botão principal, foco e item atual do menu. A cor vem dos anéis de LED das fotos.
- A etiqueta preta (`.tag`) é só para o nome impresso de uma porta.
- Todas as fotos em fileira estão na mesma escala, com a largura em centímetros.
- Sem fonte baixada, sem brilho, sem vidro, sem animação além da troca de cor dos botões.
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

Sem uso, guardadas de propósito: `assets/*-hero*`, `*-top*`, `*-rear*`, `*-gallery-*`, `*-thumb*`, `assets/port-*`, `assets/news/dez-*` e `assets/fotos/*-saidas*`. Nenhuma página as baixa.
