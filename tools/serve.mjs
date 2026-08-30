import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=resolve(import.meta.dirname,'..');const port=Number(process.env.PORT||8765);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png'};
createServer(async(req,res)=>{try{
  const requestPath=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  if(requestPath==='/demo/options.html'){
    let html=await readFile(resolve(root,'extension/options.html'),'utf8');
    html=html.replace('<head>','<head><base href="/extension/">').replace('<script type="module" src="options.mjs"></script>','<script type="module" src="/demo/manager-demo.mjs"></script>');
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(html);return;
  }
  const path=resolve(root,`.${requestPath==='/'?'/demo/index.html':requestPath}`);
  if(!path.startsWith(root+sep)||!['demo','extension'].some(dir=>path.startsWith(resolve(root,dir)+sep)))throw new Error('Forbidden');
  if(!(await stat(path)).isFile())throw new Error('Not found');
  res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(await readFile(path));
}catch{res.writeHead(404);res.end('Not found');}}).listen(port,'127.0.0.1',()=>console.log(`Local demo: http://127.0.0.1:${port} (fictional data only)`));
