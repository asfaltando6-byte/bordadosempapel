const fs=require('fs'),assert=require('assert');const html=fs.readFileSync('dist/index.html','utf8');
assert(html.includes('href="https://checkout.wiven.com.br/checkout/cmy5td9nq1r2301ppagshg5zn?offer=74AU6DB&amp;code=direct"'));
assert(html.includes('href="https://checkout.wiven.com.br/checkout/cmy5ub2eo3w2d01ofyofoya4b?offer=FR57ENB&amp;code=direct"'));
assert(!html.includes('<dialog'));
assert(!html.includes('fonts.googleapis'));
const head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)[1];
const tracking='https://deuroi.com.br/utm/pxkh9yq5skh2j75hr386awxv.js';
assert.equal(html.split(tracking).length-1,1);
assert(head.includes('<script async src="'+tracking+'"></script>'));
assert(!html.includes('klyvo-tracking'));
assert.equal((html.match(/fbq\('init','1000784222921167'\)/g)||[]).length,1);
assert.equal((html.match(/fbq\('trackSingle','1000784222921167','PageView'\)/g)||[]).length,1);
assert(html.indexOf("fbq('init'")>html.indexOf('<section class="hero"'));
assert(html.includes('t.async=!0'));
assert(!/fbq\(['"]track['"],/.test(html));
assert(!html.includes('data-plan='));
for(const m of html.matchAll(/(?:src|href)="([^"?#]+)(?:[?#][^"]*)?"/g)){if(!/^(?:[a-z][a-z0-9+.-]*:|#)/i.test(m[1]))assert(fs.existsSync('dist/'+m[1]),m[1]);}
console.log('Verified checkout links, local assets, one async DeuROI script and one Meta PageView in hero.');
