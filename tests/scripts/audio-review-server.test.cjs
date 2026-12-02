const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const {Readable, Writable} = require('node:stream');
const {test} = require('node:test');
const audioReviews = require('../../Lern-App/audio-reviews.js');

// Exercise the real request handler and file streams without opening a port.
test('audio responses support full, bounded, open-ended and suffix byte ranges', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'audio-review-range-test-'));
  const app = path.join(root, 'Lern-App'); fs.mkdirSync(app);
  const bytes = Buffer.from('0123456789');
  fs.writeFileSync(path.join(app, 'test.mp3'), bytes);
  let handler;
  const server = {listen() {}, on() {}};
  const context = vm.createContext({require:name=>name==='node:http' ? {createServer:fn=>{handler=fn;return server;}} : name === '../Lern-App/audio-reviews.js' ? audioReviews : require(name),
    __dirname:path.join(root,'scripts'), process, console, URL, setTimeout, clearTimeout});
  vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../../scripts/audio-review-server.cjs'),'utf8'),context);
  async function request(range, method = 'GET') {
    const chunks = [];
    const response = new Writable({write(chunk, encoding, done) { chunks.push(chunk); done(); }});
    response.writeHead = (status, headers) => { response.status = status; response.headers = headers; };
    const finished = new Promise((resolve,reject)=>{response.on('finish',resolve);response.on('error',reject);});
    await handler({method,url:'/test.mp3',headers:{host:'127.0.0.1:4177',...(range?{range}:{})}},response);
    await finished;
    return {status:response.status,headers:response.headers,body:Buffer.concat(chunks).toString()};
  }
  try {
    const full = await request();
    assert.equal(full.status,200); assert.equal(full.body,bytes.toString());
    assert.equal(full.headers['Content-Length'],10); assert.equal(full.headers['Accept-Ranges'],'bytes');
    for (const [range, expected, contentRange] of [
      ['bytes=2-5','2345','bytes 2-5/10'],['bytes=7-','789','bytes 7-9/10'],
      ['bytes=-3','789','bytes 7-9/10'],['bytes=8-99','89','bytes 8-9/10'],
      ['bytes=-20','0123456789','bytes 0-9/10']]) {
      const result = await request(range);
      assert.equal(result.status,206,range); assert.equal(result.body,expected,range);
      assert.equal(result.headers['Content-Range'],contentRange,range);
      assert.equal(result.headers['Content-Length'],expected.length,range);
    }
    for (const range of ['bytes=10-','bytes=6-2','bytes=-0','bytes=-','bytes=0-1,4-5','invalid']) {
      const result = await request(range);
      assert.equal(result.status,416,range); assert.equal(result.body,'',range);
      assert.equal(result.headers['Content-Range'],'bytes */10',range);
    }
    const head = await request(undefined,'HEAD');
    assert.equal(head.status,200); assert.equal(head.body,''); assert.equal(head.headers['Content-Length'],10);
  } finally { fs.rmSync(root,{recursive:true,force:true}); }
});

test('apply API validates cleanup selection and returns the updated catalogue and reviews', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(),'audio-review-api-test-'));
  const app = path.join(root,'Lern-App');
  fs.mkdirSync(path.join(app,'audio/english/review-previews'),{recursive:true});
  fs.mkdirSync(path.join(root,'scripts'));
  fs.copyFileSync(path.resolve(__dirname,'../../scripts/apply-audio-corrections.cjs'),path.join(root,'scripts/apply-audio-corrections.cjs'));
  fs.copyFileSync(path.resolve(__dirname,'../../Lern-App/audio-reviews.js'),path.join(app,'audio-reviews.js'));
  const file = `audio/english/${'1'.repeat(24)}.mp3`, previewFile = `audio/english/review-previews/${'2'.repeat(24)}.mp3`;
  const voice = {id:'bf_emma',signature:'test'};
  fs.writeFileSync(path.join(app,'english-audio-manifest.js'),`const englishAudioManifest={Hello:${JSON.stringify(file)}};const englishAudioVoice=${JSON.stringify(voice)};`);
  fs.writeFileSync(path.join(app,'audio-review-previews.js'),`const englishAudioPreviews={${JSON.stringify(file)}:${JSON.stringify({text:'Hello',previewFile,voice})}};`);
  fs.writeFileSync(path.join(app,'.audio-review-data.json'),JSON.stringify({version:1,reviews:[{text:'Hello',file,status:'good',note:'',updatedAt:'2026-11-18T10:00:00Z'}]}));
  const bytes = Buffer.concat([Buffer.from('ID3'),Buffer.alloc(600)]);
  fs.writeFileSync(path.join(app,file),bytes); fs.writeFileSync(path.join(app,previewFile),bytes);
  let handler;
  const context = vm.createContext({require:name=>name==='node:http' ? {createServer:fn=>{handler=fn;return {listen(){},on(){}};}} : name === '../Lern-App/audio-reviews.js' ? audioReviews : require(name),
    __dirname:path.join(root,'scripts'),process,console,URL,setTimeout,clearTimeout});
  vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../../scripts/audio-review-server.cjs'),'utf8'),context);
  async function request(url,body) {
    const req = Readable.from(body===undefined ? [] : [JSON.stringify(body)]);
    Object.assign(req,{url,method:body===undefined ? 'GET' : 'POST',headers:{host:'127.0.0.1:4177'}});
    const chunks = [];
    const res = new Writable({write(chunk,encoding,done){chunks.push(chunk);done();}});
    res.writeHead = status=>{res.status=status;};
    const finished = new Promise(resolve=>res.on('finish',resolve));
    await handler(req,res); await finished;
    return {status:res.status,body:JSON.parse(Buffer.concat(chunks).toString())};
  }
  try {
    assert.equal((await request('/api/apply-corrections',{deleteReplaced:'yes'})).status,400);
    assert.ok(fs.existsSync(path.join(app,file)));
    const applied = await request('/api/apply-corrections',{deleteReplaced:true});
    assert.equal(applied.status,200); assert.equal(applied.body.applied,1); assert.equal(applied.body.deleted,1);
    assert.notEqual(applied.body.manifest.Hello,file);
    assert.equal(Object.keys(applied.body.previews).length,0);
    assert.equal(fs.existsSync(path.join(app,file)),false);
    const state = await request('/api/state');
    assert.equal(state.body.manifest.Hello,applied.body.manifest.Hello);
    assert.equal(state.body.reviews.find(r=>r.file===applied.body.manifest.Hello).status,'good');
    assert.equal((await request('/api/apply-corrections',{})).body.applied,0);
  } finally { fs.rmSync(root,{recursive:true,force:true}); }
});

test('offline reports reconcile with the HTTP store by recording, retaining notes and newer ratings', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'audio-review-sync-test-'));
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  fs.mkdirSync(path.join(root, 'Lern-App'));
  let handler;
  const context = vm.createContext({
    require(name) {
      if (name === 'node:http') return {createServer(fn) { handler = fn; return {listen() {}, on() {}}; }};
      if (name === '../Lern-App/audio-reviews.js') return audioReviews;
      return require(name);
    },
    __dirname: path.join(root, 'scripts'), process, console, URL
  });
  vm.runInContext(fs.readFileSync(path.resolve(__dirname, '../../scripts/audio-review-server.cjs'), 'utf8'), context);

  let online = true;
  async function post(url, options) {
    if (!online) throw Error('offline');
    const req = Readable.from([options.body]);
    Object.assign(req, {url, method: options.method, headers: {host: '127.0.0.1:4177'}});
    const chunks = [];
    const res = new Writable({write(chunk, _encoding, done) { chunks.push(chunk); done(); }});
    res.writeHead = status => { res.status = status; };
    const finished = new Promise(resolve => res.on('finish', resolve));
    await handler(req, res);
    await finished;
    return {ok: res.status === 200, json: async () => JSON.parse(Buffer.concat(chunks).toString())};
  }

  const clip = {file: `audio/english/${'1'.repeat(24)}.mp3`, text: 'Hello'};
  const otherVersion = {...clip, file: `audio/english/${'2'.repeat(24)}.mp3`};
  const oldReview = {...clip, status: 'good', note: 'Eine vorhandene Notiz', updatedAt: '2025-12-31T23:00:00Z'};
  const stored = new Map();
  const browser = vm.createContext({
    Date: class extends Date { static now() { return Date.parse('2026-01-01T00:00:00Z'); } },
    post, storage: {getItem: key => stored.get(key), setItem: (key, value) => stored.set(key, value)}
  });
  for (const file of ['audio-reviews.js', 'audio-review-storage.js']) {
    vm.runInContext(fs.readFileSync(path.resolve(__dirname, '../../Lern-App', file), 'utf8'), browser);
  }
  const reporting = vm.runInContext('audioReviewStorage.open(() => storage, post)', browser);
  const editor = vm.runInContext('audioReviewStorage.open(() => storage, post)', browser);
  async function store(reviews) {
    const response = await post('/api/reviews', {method: 'POST', body: JSON.stringify({reviews})});
    assert.equal(response.ok, true);
    return (await response.json()).reviews;
  }

  await store([oldReview]);
  online = false;
  const {review, saved} = reporting.edit(clip, {status: 'bad', report: true});
  assert.ok(saved);
  await assert.rejects(reporting.sendReview(review), /offline/);
  editor.read();
  assert.equal(editor.current(clip).status, 'bad');
  assert.equal(editor.current(otherVersion), null);

  online = true;
  await editor.sync();
  assert.equal(editor.current(clip).status, 'bad');
  assert.equal(editor.current(clip).note, oldReview.note);
  assert.equal((await store([]))[0].note, oldReview.note);

  // The timestamp includes an offset and sorts earlier as text than the offline report.
  const newer = {...clip, status: 'good', note: 'Manuell geprüft', updatedAt: '2025-12-31T20:30:00-04:00'};
  await store([newer, {...oldReview, ...otherVersion}]);
  await editor.sync();
  assert.equal(editor.current(clip).note, newer.note);
  assert.equal(editor.current(otherVersion).note, oldReview.note);

  const reset = editor.edit(clip, {status: 'pending'});
  await editor.sendReview(reset.review);
  await store([newer]);
  await editor.sync();
  assert.equal(editor.current(clip), null);
  assert.equal(editor.current(otherVersion).status, 'good');
});
