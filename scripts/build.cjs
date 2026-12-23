/* Confere o conteúdo da vitrine e copia os arquivos públicos para dist/.
   Publica-se só depois de passar aqui (SUBIR_SITE_GITHUB). */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const has = name => fs.existsSync(path.join(root, name));
const file = (name, why) => assert(has(name), why + ': ' + name);
let images = 0;
const image = name => { file('assets/' + name + '.webp', 'Imagem ausente'); images++; };
/* Link do conteúdo: externo, rota do site ou arquivo que precisa existir. */
const VIEWS = ['inicio', 'controladoras', 'comparar', 'comprar', 'apps', 'suporte'];
const link = (href, where) => {
  assert(href, 'Link vazio em ' + where);
  if (/^(https:\/\/|mailto:)/.test(href)) return;
  if (href[0] === '#') return assert(VIEWS.includes(href.slice(1)) || C.models.some(m => m.hash === href.slice(1)), 'Rota desconhecida em ' + where + ': ' + href);
  file(href.endsWith('/') ? href + 'index.html' : href, 'Página ausente em ' + where);
};

const html = read('index.html');
const box = { window: {} };
vm.runInNewContext(read('js/content.js'), box);
const C = box.window.BF_CONTENT;

// index.html: scripts válidos, ids únicos, arquivos locais presentes.
for (const [, src] of html.matchAll(/<script\s+src="(js\/[^"?#]+)[^"]*"/g)) new vm.Script(read(src), { filename: src });
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
assert.equal(ids.length, new Set(ids).size, 'IDs repetidos no HTML.');
for (const id of ['view', 'panel-apps', 'nav', 'footer', 'gets']) assert(ids.includes(id), 'Falta o elemento #' + id);
for (const [, src] of html.matchAll(/(?:src|href)="((?:assets|css|js)\/[^"?#]+)[^"]*"/g)) file(src, 'Arquivo ausente');
for (const [, set] of html.matchAll(/srcset="([^"]+)"/g)) for (const part of set.split(',')) file(part.trim().split(' ')[0], 'Arquivo ausente');
// O instalador do Windows: link e tamanho trocados por build_windows_installer_cloud.sh.
const setup = html.match(/href="(assets\/apps\/BFMiDi-Editor-[^"]+-Setup\.exe)"/);
const size = html.match(/Setup\.exe · (\d+,\d) MB/);
assert(setup && size, 'Link ou tamanho do Setup.exe fora do padrão.');
assert(Math.abs(fs.statSync(path.join(root, setup[1])).size / 1048576 - parseFloat(size[1].replace(',', '.'))) < .11, 'O tamanho do Setup.exe na página não é o do arquivo.');
assert(!/Wi-Fi/.test(html + read('js/content.js')), 'Escreva Wi\u2011Fi com o hífen que não quebra (U+2011).');

// Modelos.
const hashes = C.models.map(m => m.hash);
assert.equal(new Set(hashes).size, hashes.length, 'Modelos com o mesmo endereço.');
for (const m of C.models) {
  const at = m.hash + ': ';
  for (const k of ['tab', 'id', 'art', 'count', 'lead', 'alt']) assert(m[k], at + 'falta ' + k);
  assert(m.cm.length === 2 && m.x > 0 && m.x < 100 && m.facts.length >= 5 && m.fit.length && m.other.length, at + 'ficha incompleta');
  assert.equal(!!m.price, !!m.store, at + 'preço e link da loja andam juntos');
  if (m.store) link(m.store, m.hash);
  for (const s of ['capa', 'cel', 'topo', 'topo-sm']) image('fotos/' + m.hash + '-' + s);
  assert.equal(m.blocks.filter(b => b.sec === 'info').length, 1, at + 'um bloco (só um) com sec: info');
  const photos = ['traseira', ...m.blocks.flatMap(b => [b.photo, ...(b.cards || []).map(c => c.photo)]).filter(Boolean)];
  for (const p of photos) for (const s of ['', '-sm']) image('fotos/' + m.hash + '-' + p + s);
  for (const b of m.blocks) {
    assert(b.title && ['pair', 'split', 'notes'].includes(b.kind), at + 'bloco inválido');
    if (b.tablet) image('fotos/' + b.tablet);
    for (const c of b.cards || [b]) { if (c.screen) image('fotos/tela-' + c.screen); if (c.photo || c.tablet || c.screen) assert(c.alt, at + 'foto sem descrição'); }
  }
  for (const k of m.ports) assert(C.ports[k], at + 'porta desconhecida: ' + k);
  for (const [k, x, y] of m.rear.at) {
    const key = typeof k === 'string' ? k : k.port;
    assert(key ? C.ports[key] : k.tag, at + 'porta desconhecida na traseira');
    assert(x > 0 && x < 100 && y > 0 && y < 100, at + 'porta fora da foto');
    if (key && key !== 'v9') assert(m.kind === 'loop' || m.ports.includes(key), at + 'a traseira mostra uma porta que a lista não tem: ' + key);
  }
  for (const [to] of m.other) assert(hashes.includes(to) || VIEWS.includes(to), at + 'modelo desconhecido em `other`: ' + to);
}
const ctrls = C.models.filter(m => m.kind !== 'loop');
for (const r of C.compare.rows) for (const m of ctrls) assert(r.port ? C.ports[r.port] : r.key ? ctrls.some(x => x[r.key]) : m.facts.some(f => f[0] === r.fact), 'Comparar: ' + m.hash + ' não tem "' + r.label + '"');

// Páginas.
assert(C.models.some(m => m.hash === C.home.hero.model), 'Início: modelo da capa desconhecido');
image('fotos/linha');
for (const n of ['mac', 'iphone']) image('apps/editor-' + n + '-cinza');
for (const d of C.home.duo) { image('fotos/' + d.photo); link(d.href, 'Início'); }
assert(C.home.faq.list.every(f => f.length === 2 && f[0] && f[1]), 'Pergunta frequente incompleta');
for (const v of C.videos) { assert(/^[\w-]{11}$/.test(v.id) && v.title, 'Vídeo inválido: ' + v.id); image('news/yt-' + v.id); }
for (const n of C.news) assert(n.title && n.version && /^\d{4}-\d{2}-\d{2}$/.test(n.date), 'Novidade incompleta: ' + n.title);
for (const i of C.nav.main) if (i.href) link(i.href, 'menu'); else assert(VIEWS.includes(i.view), 'Menu: página desconhecida ' + i.view);
for (const g of C.support.groups) for (const l of g.links) link(l.href, 'Suporte');
for (const col of C.footer.cols) for (const l of col.links || []) link(l.href, 'rodapé');
link(C.footer.obd.href, 'rodapé');

const out = path.join(root, 'dist');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
fs.copyFileSync(path.join(root, 'index.html'), path.join(out, 'index.html'));
for (const dir of ['assets', 'css', 'js', 'setlist', 'backup-view', 'monitor-midi', 'bfview', 'obd']) if (has(dir)) fs.cpSync(path.join(root, dir), path.join(out, dir), { recursive: true });
console.log('Conferido: ' + C.models.length + ' modelos, ' + images + ' imagens, links e arquivos locais. Site em dist/.');
