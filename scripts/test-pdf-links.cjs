const assert=require('node:assert/strict');
const fs=require('node:fs');
const {resolve,formatOfficeText,formatOfficeRecord,officeResources,officeParts}=require('../www/pdf-links.js');
const base='https://localhost/index.html';
for(const [input,path,page] of [
 ['./data/pdfs/biblioteca/constituicoes-regra-diretorio-osm-2015.pdf#page=25','data/pdfs/biblioteca/constituicoes-regra-diretorio-osm-2015.pdf',25],
 ['./data/pdfs/missal/antonio.pdf','data/pdfs/missal/antonio.pdf',1],
 ['./data/pdfs/oficios/piecruz.pdf#page=3','data/pdfs/oficios/piecruz.pdf',3],
 ['http://servidimaria.net/sitoosm/po/textos-osm/livros-liturgicos-osm/missa/dolorosa.pdf','data/pdfs/missal/dolorosa.pdf',1],
 ['http://servidimaria.net/sitoosm/po/textos-osm/livros-liturgicos-osm/lhoras/ordinario.pdf#page=2','data/pdfs/oficios/ordinario.pdf',2],
 ['./data/pdfs/missal/antonio.pdf#page=-1','data/pdfs/missal/antonio.pdf',1],
])assert.deepEqual(resolve(input,base),{path,page});
for(const input of ['https://outro.example/document.pdf','file:///data/pdfs/missal/antonio.pdf','/data/pdfs/../secret.pdf','javascript:alert(1)','/data/pdfs/missal/../secret.pdf'])assert.equal(resolve(input,base),null,input);
let count=0;
function inspect(value){
 if(Array.isArray(value))value.forEach(inspect);
 else if(value&&typeof value==='object'){
  if(value.pdf_url&&value.local_pdf_url){
   const remote=resolve(value.pdf_url,base),local=resolve(value.local_pdf_url,base);
   assert.deepEqual(remote,local);assert(fs.existsSync('www/'+local.path));count++;
  }
  Object.values(value).forEach(inspect);
 }
}
for(const file of ['missas-osm.json','oficios-osm.json'])inspect(JSON.parse(fs.readFileSync('www/data/'+file)));
assert.equal(count,63);
console.log('PDFs: 63 links oficiais correspondem aos arquivos locais; páginas da busca preservadas; endereços externos não confundidos com assets.');
const offices=JSON.parse(fs.readFileSync('www/data/oficios-osm.json'));
const fixed=Object.values(offices.celebracoes);
const records=fixed.filter(item=>item.local_pdf_url);
const plain=html=>html.replace(/<[^>]+>/g,'').replace(/&(amp|lt|gt|quot|#39);/g,(_,entity)=>({amp:'&',lt:'<',gt:'>',quot:'"', '#39':"'"})[entity]);
const compact=value=>value.replace(/\s+/g,' ').trim();
assert.equal(fixed.length,32);
assert.equal(records.length,26);
for(const item of records){
 const rendered=formatOfficeRecord(item);
 assert.equal((rendered.match(/class="office-source-note"/g)||[]).length,1,item.pdf_file);
 assert.ok(!Object.hasOwn(item,'pdf_transcript'),item.pdf_file);
 const displayed=compact(plain(rendered));
 for(const hour of Object.values(item.material.horas)){
  for(const part of officeParts(hour)){
   // As I e II Vésperas mudam de posição na ordem das horas.
   const sections=part.text.split(/\n(?=(?:II )?Vésperas[ \t]*\n)/i);
   for(const section of sections)assert.ok(displayed.includes(compact(section)),item.pdf_file+' · '+hour.titulo);
  }
 }
}
assert.equal(offices.sabados_marianos_pdf.length,4);
for(const item of offices.sabados_marianos_pdf){
 assert.ok(item.pdf_transcript);
 assert.equal(compact(plain(formatOfficeRecord(item))),compact(item.pdf_transcript.replace(/Copyright[^\n]*/g,'').trim()+'\n'+item.pdf_transcript.split('\n').find(line=>line.includes('Copyright')).trim()));
}
const [movable]=offices.celebracoes_moveis;
assert.equal(compact(plain(formatOfficeRecord(movable))),compact(movable.text));
assert.ok(!Object.hasOwn(movable,'pdf_transcript'));
assert.equal((officeResources(movable).match(/office-pdf-link/g)||[]).length,1);
const pucci=formatOfficeRecord(offices.celebracoes['01-12']);
assert.match(pucci,/<h3 class="office-hour-heading">Ofício das Leituras<\/h3>/);
assert.ok((pucci.match(/office-hymn-stanza/g)||[]).length>=6,'Preservar as estrofes do hino de Pucci');
assert.match(pucci,/Antônio Maria Pucci nasceu em Poggiole, pequeno povoado da diocese de Pistóia, Itália, em 1819\. Aos 18 anos/);
const founders=plain(formatOfficeRecord(offices.celebracoes['02-17']));
assert.match(founders,/Suas vidas estavam escondidas com Cristo em Deus/);
assert.match(founders,/Sua descendência há de manter-se fiel às alianças/);
assert.match(founders,/R\. E seu amor em nós será perfeito/);
const augustine=compact(plain(formatOfficeRecord(offices.celebracoes['08-28'])));
assert.match(augustine,/mas perto de mim permanecíeis/);
assert.match(augustine,/mais perto de mim permanecíeis/);
const allSaints=compact(plain(formatOfficeRecord(offices.celebracoes['11-16'])));
assert.match(allSaints,/Cântico \(Dn 3,57-88.56\)/);
assert.match(allSaints,/Salmos e cântico do domingo da Ia semana, p\. 514/);
assert.match(formatOfficeRecord(offices.celebracoes['10-03']),/Leitura hagiográfica/);
assert.match(formatOfficeText('<img src=x onerror=alert(1)>'),/&lt;img/);
console.log('Leitura completa: 26 Ofícios estruturados, celebração móvel, quatro transcrições marianas e variantes conferidas.');

// A56: quebras de página dentro de frases não criam novos parágrafos.
const porro=formatOfficeRecord(offices.celebracoes['10-25']);
assert.match(porro,/seu apostolado: a educação cristã das crianças/);
// Verificar separadamente dois trechos da mesma transcrição, sem atribuir outra celebração.
assert.match(porro,/em servir sempre melhor o Senhor/);
assert.match(formatOfficeText('HINO\n\nPrimeira estrofe\n\nsegunda estrofe'),/office-hymn-stanza[\s\S]*office-hymn-stanza/);
