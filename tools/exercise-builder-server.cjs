#!/usr/bin/env node
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const app = path.join(root, 'Lern-App');
const catalogFile = path.join(app, 'custom-exercises.js');
const port = Number(process.env.EXERCISE_BUILDER_PORT || 4178);
const host = '127.0.0.1';

function send(res, status, data, type = 'application/json; charset=utf-8') {
  const body = type.startsWith('application/json') ? JSON.stringify(data) : data;
  res.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.setEncoding('utf8');
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 5e6) reject(Error('Zu viele Daten.'));
    });
    req.on('end', () => {
      try { resolve(JSON.parse(body || '{}')); }
      catch { reject(Error('Ungültiges JSON.')); }
    });
    req.on('error', reject);
  });
}

function readCatalog(file = catalogFile) {
  try {
    const text = fs.readFileSync(file, 'utf8');
    const match = text.match(/var lernlaborCustomExercises\s*=\s*(\{.*?\});/s);
    if (!match) throw Error('Katalogformat ungültig');
    const catalog = JSON.parse(match[1]);
    if (catalog.version !== 1 || !Array.isArray(catalog.topics)) throw Error('Katalogformat ungültig');
    return catalog;
  } catch (error) {
    if (error.code === 'ENOENT') return { version: 1, topics: [] };
    throw error;
  }
}

function writeCatalog(catalog, file = catalogFile) {
  const pending = `${file}.pending`;
  fs.writeFileSync(pending, `// Lokal erstellte Übungen. Diese Datei wird vom Übungs-Builder verwaltet.\nvar lernlaborCustomExercises = ${JSON.stringify(catalog, null, 2)};\n`);
  fs.renameSync(pending, file);
}

function validate(catalog) {
  if (catalog?.version !== 1 || !Array.isArray(catalog.topics)) throw Error('Ungültiger Katalog');
  const ids = new Set();
  for (const topic of catalog.topics) {
    if (!/^custom:(math|german|english):[1-6]:[a-z0-9-]+$/.test(topic?.id || '')) throw Error('Ungültige Themen-ID');
    if (ids.has(topic.id)) throw Error('Themen-ID kommt doppelt vor');
    ids.add(topic.id);
    if (!['math', 'german', 'english'].includes(topic.subject) || !Number.isInteger(topic.grade) || topic.grade < 1 || topic.grade > 6 || !topic.title?.trim() || !topic.explanation?.trim() || !Array.isArray(topic.questions) || !topic.questions.length) throw Error('Ungültiges Thema');
    for (const question of topic.questions) {
      if (!question?.text?.trim() || question.answer === undefined || question.answer === null || String(question.answer).trim() === '') throw Error('Ungültige Aufgabe');
      if (question.options !== undefined) {
        if (!Array.isArray(question.options) || question.options.length < 2) throw Error('Ungültige Antwortoptionen');
        if (!question.options.map(String).includes(String(question.answer))) throw Error('Die richtige Antwort muss unter den Antwortoptionen stehen');
      }
    }
  }
  return true;
}

function serveFile(res, file, type) {
  try {
    const stat = fs.statSync(file);
    if (!stat.isFile()) throw Error('missing');
    res.writeHead(200, {
      'Content-Type': type,
      'Cache-Control': 'no-store',
      'Content-Length': stat.size,
      'X-Content-Type-Options': 'nosniff'
    });
    fs.createReadStream(file).pipe(res);
  } catch {
    send(res, 404, { error: 'Not found' });
  }
}

function createServer({ catalogPath = catalogFile, serverPort = port } = {}) {
  return http.createServer(async (req, res) => {
    const hostHeader = req.headers.host || '';
    if (!['127.0.0.1', 'localhost'].includes(hostHeader.split(':')[0])) return send(res, 403, { error: 'Nur lokal erlaubt' });
    const origin = req.headers.origin;
    const allowedOrigins = [
      `http://127.0.0.1:${serverPort}`,
      `http://localhost:${serverPort}`,
      'http://localhost:63342',
      'http://127.0.0.1:63342'
    ];
    if (origin && !allowedOrigins.includes(origin)) return send(res, 403, { error: 'Cross-origin verweigert' });
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
    if (req.method === 'OPTIONS') {
      if (!origin) return send(res, 403, { error: 'Cross-origin verweigert' });
      res.writeHead(204, {
        'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '600',
        'Vary': 'Origin'
      });
      return res.end();
    }

    const url = new URL(req.url, `http://${hostHeader}`);
    try {
      if (url.pathname === '/' || url.pathname === '/exercise-builder.html') return serveFile(res, path.join(__dirname, 'exercise-builder.html'), 'text/html; charset=utf-8');
      if (url.pathname === '/exercise-builder.css') return serveFile(res, path.join(__dirname, 'exercise-builder.css'), 'text/css; charset=utf-8');
      if (url.pathname === '/exercise-builder.js') return serveFile(res, path.join(__dirname, 'exercise-builder.js'), 'text/javascript; charset=utf-8');
      if (url.pathname === '/exercise-builder-model.js') return serveFile(res, path.join(__dirname, 'exercise-builder-model.js'), 'text/javascript; charset=utf-8');
      if (url.pathname === '/lesson-session.js' || url.pathname === '/Lern-App/lesson-session.js') return serveFile(res, path.join(app, 'lesson-session.js'), 'text/javascript; charset=utf-8');
      if (url.pathname === '/api/exercises' && req.method === 'GET') return send(res, 200, readCatalog(catalogPath));
      if (url.pathname === '/api/exercises' && req.method === 'PUT') {
        const catalog = await readJson(req);
        validate(catalog);
        writeCatalog(catalog, catalogPath);
        return send(res, 200, catalog);
      }
      return send(res, 404, { error: 'Not found' });
    } catch (error) {
      return send(res, 400, { error: error.message || 'Anfrage fehlgeschlagen' });
    }
  });
}

function openInBrowser(url) {
  const [command, args] = process.platform === 'darwin'
    ? ['open', [url]]
    : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  try {
    spawn(command, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
  } catch {}
}

if (require.main === module) {
  const server = createServer();
  server.on('error', error => {
    if (error.code !== 'EADDRINUSE') throw error;
    const alternative = process.platform === 'win32'
      ? 'set EXERCISE_BUILDER_PORT=4199 && tools\\start-exercise-builder.cmd'
      : 'EXERCISE_BUILDER_PORT=4199 ./tools/start-exercise-builder.sh';
    console.error(`Port ${port} ist schon belegt. Läuft der Builder bereits? Öffne http://${host}:${port}/exercise-builder.html`);
    console.error(`Sonst anderen Port wählen: ${alternative}`);
    process.exit(1);
  });
  server.listen(port, host, () => {
    const url = `http://${host}:${server.address().port}/exercise-builder.html`;
    console.log(`Übungs-Builder: ${url}`);
    console.log(`Schreibt Themen nach ${path.relative(root, catalogFile)}`);
    if (!process.argv.includes('--no-open')) openInBrowser(url);
  });
}

module.exports = { catalogFile, validate, readCatalog, writeCatalog, createServer };
