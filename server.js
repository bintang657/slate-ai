// Jalankan lokal: node server.js  (butuh Node 18+)
const http=require('http'),fs=require('fs'),path=require('path'),chat=require('./api/chat.js');
try{fs.readFileSync('.env','utf8').split('\n').forEach(l=>{const m=l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);if(m&&!process.env[m[1]])process.env[m[1]]=m[2]})}catch{}
const T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const OK=['index.html','config.js','manifest.json'];
http.createServer((req,res)=>{
  const u=req.url.split('?')[0];
  if(u==='/api/chat'){let d='';req.on('data',c=>{d+=c;if(d.length>1e5)req.destroy()});
    return req.on('end',()=>{try{req.body=JSON.parse(d||'{}')}catch{req.body={}}chat(req,res)})}
  const f=u==='/'?'index.html':u.slice(1);
  if(!(OK.includes(f)||f.startsWith('assets/'))||f.includes('..')){res.statusCode=404;return res.end('Not found')}
  fs.readFile(path.join(__dirname,f),(e,b)=>{if(e){res.statusCode=404;return res.end('Not found')}res.setHeader('Content-Type',T[path.extname(f)]||'application/octet-stream');res.end(b)});
}).listen(process.env.PORT||3000,()=>console.log('Slate jalan di http://localhost:'+(process.env.PORT||3000)));
