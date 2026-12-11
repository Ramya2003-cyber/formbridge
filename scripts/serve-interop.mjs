import http from 'node:http';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const project = path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const root = path.join(project,'dist');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css'};
const server=http.createServer(async(req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*'); res.setHeader('Cache-Control','no-store');
  try{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file=pathname==='/'?path.join(project,'tests/browser-harness.html'):pathname==='/harness.js'?path.join(project,'tests/browser-harness.js'):path.resolve(root,`.${pathname}`);
    if(!file.startsWith(project+path.sep))throw new Error('Invalid path');
    const data=await readFile(file);res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');res.end(data);
  }catch{res.writeHead(404);res.end('Not found');}
});
server.listen(4180,'127.0.0.1',()=>console.log('Interoperability test caller: http://127.0.0.1:4180'));
