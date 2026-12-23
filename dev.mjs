// No dependencies. Only expose Luna's runtime assets on the loopback interface.
import { createServer } from 'node:http';
import { createReadStream, watch } from 'node:fs';
import { lstat, readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));
const address = '127.0.0.1';
const streams = new Set();
let port = Number(process.env.LUNA_PORT || 3000);
if (!Number.isInteger(port) || port < 0 || port > 65535) throw Error('Invalid LUNA_PORT');

const server = createServer(async (req,res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.headers.host !== address+':'+port && req.headers.host !== 'localhost:'+port) {
    res.writeHead(403).end(); return;
  }
  if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405).end(); return; }
  const route = req.url.split('?')[0];
  if (route === '/favicon.ico') { res.writeHead(204).end(); return; }
  if (route === '/__luna_updates') {
    res.writeHead(200, {'Content-Type':'text/event-stream'});
    res.write(': connected\n\n');
    streams.add(res);
    res.on('close',()=>streams.delete(res));
    return;
  }
  try {
    if (route === '/' || route === '/index.html') {
      const html = await readFile(join(root,'index.html'),'utf8');
      const refresh = '<script>new EventSource("/__luna_updates").onmessage=()=>location.reload()</script>';
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
      res.end(html.replace('</body>',refresh+'</body>'));
      return;
    }
    const image = /^\/brand\/[a-z0-9_-]+\.(png|jpg)$/i.exec(route);
    if (!image && !/^\/moon-data\/(?:tiles\/\d+|[a-z0-9_-]+)\.js$/i.test(route)) {
      res.writeHead(404).end();return;
    }
    const path = join(root,route);
    const stat = await lstat(path);
    if (!stat.isFile()) { res.writeHead(404).end();return; }
    const mime = image ? (image[1]==='png'?'image/png':'image/jpeg') : 'text/javascript; charset=utf-8';
    res.writeHead(200,{'Content-Type':mime,'Content-Length':stat.size});
    createReadStream(path).on('error',()=>res.destroy()).pipe(res);
  } catch { res.writeHead(404).end(); }
});

let timer;
for (const directory of ['.', 'moon-data', 'moon-data/tiles']) {
  watch(join(root,directory), {persistent:false}, (_,name)=>{
    if (!name || !/^(?:index\.html|[a-z0-9_-]+\.js)$/i.test(name)) return;
    clearTimeout(timer);
    timer=setTimeout(()=>{ for(const res of streams)res.write('data: reload\n\n'); },200);
  });
}
server.on('error',error=>{
  if (error.code==='EADDRINUSE' && port!==0) {
    port=0;
    server.listen(port,address);
  } else throw error;
});
server.once('listening',()=>{
  port=server.address().port;
  const url='http://'+address+':'+port+'/';
  console.log('Luna is running at '+url+'\nKeep this window open. Press Control-C to stop.');
  if (process.argv.includes('--open') && process.platform==='darwin') {
    spawn('/usr/bin/open',[url],{stdio:'ignore'}).on('error',()=>console.log('Open the URL above in your browser.'));
  }
});
server.listen(port,address);
