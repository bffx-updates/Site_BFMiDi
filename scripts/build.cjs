/* Valida o conteúdo e copia apenas os arquivos públicos da vitrine. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'js/content.js'), 'utf8'), context);
for (const match of html.matchAll(/<script\s+src="(js\/[^"?#]+)"/g)) {
  new vm.Script(fs.readFileSync(path.join(root, match[1]), 'utf8'), { filename: match[1] });
}
const content = context.window.BF_CONTENT;
assert.equal(new Set(content.models.map(m => m.hash)).size, content.models.length, 'Links dos modelos repetidos.');
// O script do <head> decide o menu antes da primeira pintura e tem a lista dele.
const headList = (html.match(/var model = \/\^\(([^)]*)\)\$\//) || [])[1];
assert.equal(headList, content.models.map(m => m.hash).join('|'), 'A lista de modelos do <head> não é a do content.js.');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
assert.equal(ids.length, new Set(ids).size, 'IDs repetidos no HTML.');
const sections = content.sub.items.concat(content.resources ? content.resources.items : []);
// Recursos e Conexões são trechos da página do modelo, sem painel próprio.
for (const section of sections) if (!['info', 'conects'].includes(section.key)) assert(ids.includes('panel-' + section.key), 'Painel ausente: ' + section.key);
let images = 0;
for (const model of content.models) {
  assert(model.specs.length && model.h1.length === 2 && model.dimensions, 'Ficha incompleta: ' + model.id);
  const photo = name => { assert(fs.existsSync(path.join(root, 'assets', name + '.webp')), 'Foto ausente: ' + name); images++; };
  for (const size of ['', '-sm', '-xs', '-thumb']) photo(model.shot + size);
  // A página do modelo (C.pages) e as fotos dela, em assets/fotos/.
  const page = content.pages[model.hash];
  assert(page && page.title.length === 2 && page.facts.length === 4, 'Página do modelo incompleta: ' + model.hash);
  for (const sec of ['info', 'conects']) assert.equal(page.blocks.filter(b => b.sec === sec).length, 1, model.hash + ': falta o trecho ' + sec);
  const names = ['hero', ...page.blocks.flatMap(b => [b.photo, ...(b.cards || []).map(c => c.photo)]).filter(Boolean)];
  for (const name of names) for (const size of ['', '-sm']) photo('fotos/' + model.hash + '-' + name + size);
  for (const b of page.blocks) {
    if (b.tablet) photo('fotos/' + b.tablet);
    for (const port of b.ports || []) assert(typeof port === 'object' ? !port.port || content.ports[port.port] : content.ports[port], 'Porta desconhecida em ' + model.hash + ': ' + port);
  }
}
for (const model of content.models) for (const key of model.ports || []) {
  assert(content.ports && content.ports[key], 'Porta desconhecida em ' + model.id + ': ' + key);
}
for (const match of html.matchAll(/(?:src|href)="((?:assets|css|js)\/[^"?#]+)"/g)) {
  assert(fs.existsSync(path.join(root, match[1])), 'Arquivo ausente: ' + match[1]);
}
// Os cartões de Downloads/Manual apontam para páginas locais (backup-view/,
// monitor-midi/) pelo content.js, que o laço acima não enxerga.
for (const section of content.resources ? content.resources.items : []) {
  for (const link of section.links || []) {
    if (!link.href || /^(https?:|#|mailto:)/.test(link.href)) continue;
    assert(fs.existsSync(path.join(root, link.href.split(/[?#]/)[0])), 'Página ausente: ' + link.href);
  }
}
// Páginas do site (dez/2026): Início, Controladoras e rodapé. As imagens das
// novidades e as miniaturas dos vídeos ficam em assets/news/.
for (const key of ['inicio', 'controladoras']) assert(ids.includes('panel-' + key), 'Painel ausente: ' + key);
assert(ids.includes('site-footer'), 'Rodapé ausente.');
assert(content.home && content.lineup && content.footer, 'Faltam os textos do Início, de Controladoras ou do rodapé.');
const news = content.news || [], videos = content.videos || [];
assert(news.some(n => n.feature && n.shot), 'O Início precisa de uma novidade com feature e shot.');
const newsFile = name => path.join(root, 'assets', 'news', name + '.webp');
for (const n of news) {
  assert(n.title && n.text && /^\d{4}-\d{2}-\d{2}$/.test(n.date), 'Novidade incompleta: ' + n.key);
  if (n.shot) for (const size of ['', '-sm']) assert(fs.existsSync(path.join(root, 'assets', n.shot + size + '.webp')), 'Foto ausente: ' + n.shot + size);
  else assert(n.img && fs.existsSync(newsFile(n.img)), 'Imagem de novidade ausente: ' + n.img);
  images++;
}
videos.forEach((v, i) => {
  assert(/^[\w-]{11}$/.test(v.id) && v.title, 'Vídeo inválido: ' + v.id);
  if (i < 5) { assert(fs.existsSync(newsFile('yt-' + v.id)), 'Miniatura ausente: yt-' + v.id); images++; }
});
if (videos.length) assert(fs.existsSync(newsFile('yt-' + videos[0].id + '-lg')), 'Miniatura grande ausente: yt-' + videos[0].id + '-lg');
const resKeys = sections.flatMap(sec => (sec.links || []).map(l => l.key));
for (const col of content.footer.cols) for (const link of col.links || []) {
  if (link.res) assert(resKeys.includes(link.res), 'Rodapé aponta para um link que não existe: ' + link.res);
  if (link.href && !/^(https?:|#|mailto:)/.test(link.href)) assert(fs.existsSync(path.join(root, link.href.split(/[?#]/)[0])), 'Página ausente no rodapé: ' + link.href);
}
// "OBD" na linha final do rodapé: o APK do BFX OBD (obd/).
if (content.footer.obd) assert(fs.existsSync(path.join(root, content.footer.obd.href)), 'Arquivo do link OBD ausente: ' + content.footer.obd.href);
for (const hash of Object.keys(content.lineup.pitch || {})) assert(content.models.some(m => m.hash === hash), 'Frase de modelo desconhecido: ' + hash);
const output = path.join(root, 'dist');
fs.mkdirSync(output, { recursive: true });
fs.copyFileSync(path.join(root, 'index.html'), path.join(output, 'index.html'));
for (const folder of ['assets', 'css', 'js', 'backup-view', 'monitor-midi']) fs.cpSync(path.join(root, folder), path.join(output, folder), { recursive: true });
// Editor de Setlist (setlist/): gerado por `node webApp/build_setlist_site.mjs`;
// copiado só se existir (o cartão que aponta pra ele pode estar desligado).
if (fs.existsSync(path.join(root, 'setlist', 'index.html'))) fs.cpSync(path.join(root, 'setlist'), path.join(output, 'setlist'), { recursive: true });
// Páginas legais do BFX VIEW (bfview/): cópia de BFX_VIEW/legal/privacidade.html
// e termos.html, publicadas em 20/out/2026 para a ficha da Google Play.
if (fs.existsSync(path.join(root, 'bfview'))) fs.cpSync(path.join(root, 'bfview'), path.join(output, 'bfview'), { recursive: true });
// APK do BFX OBD (obd/): o link "OBD" do rodapé baixa este arquivo.
if (fs.existsSync(path.join(root, 'obd'))) fs.cpSync(path.join(root, 'obd'), path.join(output, 'obd'), { recursive: true });
console.log('Validação concluída: ' + content.models.length + ' modelos, ' + sections.length + ' painéis, ' + images + ' imagens e referências locais válidas.');
console.log('Site estático preparado em dist/.');
