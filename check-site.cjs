const fs=require('fs'),assert=require('assert');const html=fs.readFileSync('dist/index.html','utf8');
assert(html.includes('href="https://pay.wiapy.com/6b0fef01a3f9e70cf17829e5"'));
assert(html.includes('href="https://pay.wiapy.com/6b0ff07ba3f9e70cf178c579"'));
assert(!html.includes('<dialog'));
assert(!html.includes('fonts.googleapis'));
const head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)[1];
const tracking='https://deuroi.com.br/utm/pxkh9yq5skh2j75hr386awxv.js';
assert.equal(html.split(tracking).length-1,1);
assert(head.includes('<script async src="'+tracking+'"></script>'));
for(const file of ['dist/index.html','dist/app.js']){
 assert(!/fbq|fbevents|connect\.facebook|facebook\.com\/tr|1000784222921167/i.test(fs.readFileSync(file,'utf8')),file);
}
assert(!html.includes('data-plan='));
for(const m of html.matchAll(/(?:src|href)="([^"?#]+)(?:[?#][^"]*)?"/g)){if(!/^(https?:|#)/.test(m[1]))assert(fs.existsSync('dist/'+m[1]),m[1]);}
console.log('Verified checkout links, local assets, one async DeuROI script in head, and no direct Meta Pixel.');
