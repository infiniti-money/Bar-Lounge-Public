import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { readFile, stat } from 'node:fs/promises';
const read = f => readFile(new URL('../'+f,import.meta.url),'utf8');
const maps = 'https://maps.app.goo.gl/kv8LRzvJqHKnKVfq5?g_st=ic';
test('customer website and PWA are Cera Day & Night',async()=>{
 const [html,manifest,icon,worker,js] = await Promise.all([read('index.html'),read('guest.webmanifest'),read('icon.svg'),read('guest-sw.js'),read('venue.js')]);
 assert.match(html,/Cera Day &amp; Night/);
 assert.equal(JSON.parse(manifest).name,'Cera Day & Night');
 assert.match(icon,/Cera Day and Night/);
 assert.match(worker,/cera-day-night-shell-v3/);
 assert.match(js,/Cera Day & Night/);
 for(const file of [html,manifest,icon,worker,js])assert.doesNotMatch(file,/Tân Design|Cera Bar & Lounge/);
});
test('owner supplied Maps link is used for every navigation and JSON-LD',async()=>{
 const html=await read('index.html');
 assert.ok(html.includes(maps));
 assert.match(html,/"hasMap":"https:\/\/maps\.app\.goo\.gl\/kv8LRzvJqHKnKVfq5/);
 assert.doesNotMatch(html,/aKr6zDGaxRdEsH2n6|B2-02S05A/);
});
test('red-black glassmorphism remains accessible and photos are authentic',async()=>{
 const [html,css,base] = await Promise.all([read('index.html'),read('cera-theme.css'),read('venue.css')]);
 assert.ok(html.includes('cera-theme.css'));
 assert.match(css,/--cera-red:#f04465/);
 assert.match(css,/backdrop-filter:blur/);
 assert.match(css,/prefers-reduced-transparency/);
 assert.match(css,/prefers-reduced-motion/);
 assert.match(base,/\.hero/);
 assert.doesNotMatch(html,/images\.unsplash\.com/);
 for(const file of ['assets/cera-hero.avif','assets/cera-gallery-02.avif','assets/cera-gallery-03.avif']){
   assert.ok((await stat(new URL('../'+file,import.meta.url))).size>1500,'Missing real photo: '+file);
   assert.ok(html.includes(file.split('/').at(-1)));
 }
});

test('offline shell caches a response after the page consumes its body', async () => {
 const scope = 'https://example.test/Bar-Lounge-Public/';
 const asset = scope + 'guest-utils.mjs';
 const home = scope + 'index.html';
 const store = new Map();
 const handlers = new Map();
 let online = true;
 let releaseCache;
 const cache = {
   async put(key, response) { store.set(key, await response.text()); }
 };
 const caches = {
   open: () => new Promise(resolve => { releaseCache = () => resolve(cache); }),
   async match(key) { return store.has(key) ? new Response(store.get(key)) : undefined; }
 };
 runInNewContext(await read('guest-sw.js'), {
   self: { registration: { scope }, addEventListener: (name, fn) => handlers.set(name, fn) },
   caches, URL, Response,
   async fetch() {
     if (!online) throw new Error('offline fixture');
     const response = new Response('updated shell');
     Object.defineProperty(response, 'type', { value: 'basic' });
     return response;
   }
 });
 function request(url, method = 'GET', mode = 'cors') {
   const result = {};
   handlers.get('fetch')({
     request: { url, method, mode },
     respondWith(p) { result.response = p; },
     waitUntil(p) { result.cached = p; }
   });
   return result;
 }
 for (const [url, mode] of [[asset, 'cors'], [scope + '?table=QA-01', 'navigate']]) {
   const result = request(url, 'GET', mode);
   assert.equal(await (await result.response).text(), 'updated shell');
   releaseCache();
   await result.cached;
 }
 online = false;
 assert.equal(await (await request(asset).response).text(), 'updated shell');
 assert.equal(await (await request(scope + '?table=QA-02', 'GET', 'navigate').response).text(), 'updated shell');
 assert.deepEqual([...store.keys()].sort(), [asset, home].sort());
 assert.equal(request(asset, 'POST').response, undefined);
 assert.equal(request(asset + '?v=1').response, undefined);
 assert.equal(request('https://example.test/api/orders').response, undefined);
 assert.equal(request('https://elsewhere.test/order').response, undefined);
});
