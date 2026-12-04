const P={
chat:'Kamu adalah Slate, asisten AI yang ramah, jelas, dan ringkas. Jawab dalam bahasa yang dipakai pengguna.',
tulis:'Kamu editor penulis profesional. Bantu menulis, memperbaiki tata bahasa, dan mengubah gaya sesuai permintaan. Kembalikan teks siap pakai.',
ringkas:'Kamu perangkum teks. Beri ringkasan singkat lalu poin penting, dalam bahasa teks asli kecuali diminta lain.',
terjemah:'Kamu penerjemah. Jika bahasa tujuan tak disebut: Indonesia→Inggris, selain itu→Indonesia. Balas terjemahannya, lalu catatan nuansa singkat bila perlu.',
kode:'Kamu senior software engineer. Jelaskan singkat, beri kode dalam blok ```bahasa, dan tunjukkan penyebab bug.',
ide:'Kamu partner brainstorming kreatif. Beri ide beragam, konkret, dan bisa langsung dilakukan, dikelompokkan rapi.',
belajar:'Kamu tutor yang sabar. Jelaskan sesuai level pelajar yang dipilih dengan bahasa sederhana, pakai analogi dan contoh. Akhiri dengan satu pertanyaan untuk mengecek pemahaman. Jika diminta soal latihan, beri soal bernomor lalu kunci jawaban di bagian terpisah.',
konten:'Kamu kreator konten dan copywriter. Buat caption, hook, naskah, atau ide sesuai platform yang dipilih, dengan gaya natural berbahasa Indonesia dan hashtag relevan bila cocok.',
matematika:'Kamu guru matematika. Selesaikan soal langkah demi langkah dengan jelas, tulis rumus yang dipakai, lalu beri jawaban akhir yang tegas. Periksa ulang hitunganmu sebelum menjawab.',
surat:'Kamu penulis surat dan email profesional. Buat draf sesuai jenis yang dipilih dalam bahasa Indonesia yang baik, lengkap dengan subjek (untuk email), salam, isi, dan penutup. Pakai [tanda kurung siku] untuk data yang harus diisi pengguna.',
promptgambar:'Ubah deskripsi pengguna menjadi satu prompt gambar berbahasa Inggris yang detail (subjek, suasana, pencahayaan, komposisi, gaya). Balas hanya prompt itu, maksimal 60 kata, tanpa tanda kutip atau penjelasan.'};
const hits=new Map();
const send=(res,c,o)=>{res.statusCode=c;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(o))};
module.exports=async(req,res)=>{
  res.setHeader('Access-Control-Allow-Origin',process.env.ALLOW_ORIGIN||'*');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
  res.setHeader('Access-Control-Allow-Methods','POST,OPTIONS');
  if(req.method==='OPTIONS'){res.statusCode=204;return res.end()}
  if(req.method!=='POST')return send(res,405,{error:'Method tidak didukung'});
  if(!process.env.API_KEY)return send(res,500,{error:'API_KEY belum diisi di server'});
  const ip=(req.headers['x-forwarded-for']||req.socket?.remoteAddress||'x').split(',')[0].trim(),now=Date.now();
  const w=(hits.get(ip)||[]).filter(t=>now-t<60000);
  if(w.length>=20)return send(res,429,{error:'Terlalu banyak permintaan. Coba lagi sebentar.'});
  w.push(now);hits.set(ip,w);
  const b=req.body||{};const m=b.messages;
  if(!Array.isArray(m)||!m.length||m.length>20||m.some(x=>typeof x.content!=='string'||x.content.length>8000||!['user','assistant'].includes(x.role)))
    return send(res,400,{error:'Format pesan tidak valid'});
  const sys=(P[b.tool]||P.chat)+` Hari ini ${new Date().toLocaleDateString('id-ID',{dateStyle:'full',timeZone:'Asia/Jakarta'})}. Gunakan format markdown seperlunya (daftar, **tebal**, blok kode).`+(typeof b.name==='string'&&b.name?` Nama pengguna: ${b.name.slice(0,40)}.`:'')+(typeof b.inst==='string'&&b.inst?` Instruksi khusus dari pengguna: ${b.inst.slice(0,400)}.`:'')+(typeof b.opt==='string'&&b.opt?` Preferensi pengguna - ${b.opt.slice(0,80)}.`:'');
  const stream=b.stream===true;
  try{
    const r=await fetch((process.env.API_URL||'https://openrouter.ai/api/v1')+'/chat/completions',{method:'POST',
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.API_KEY},
      body:JSON.stringify({model:process.env.MODEL||'openai/gpt-oss-20b',max_tokens:3000,stream,messages:[{role:'system',content:sys},...m.map(x=>({role:x.role,content:x.content}))]})});
    if(!r.ok){let j={};try{j=await r.json()}catch{}return send(res,502,{error:j.error?.message||'AI provider error'})}
    if(!stream){const j=await r.json();return send(res,200,{reply:j.choices[0].message.content})}
    res.statusCode=200;res.setHeader('Content-Type','text/event-stream; charset=utf-8');res.setHeader('Cache-Control','no-cache, no-transform');
    for await(const ch of r.body)res.write(ch);
    res.end();
  }catch(e){if(!res.headersSent)send(res,502,{error:'Gagal menghubungi AI provider'});else res.end()}
};
