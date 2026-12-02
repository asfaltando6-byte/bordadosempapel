const fs=require('fs'),vm=require('vm'),assert=require('assert');const html=fs.readFileSync('dist/index.html','utf8');
assert(html.includes('href="https://pay.wiapy.com/6b0fef01a3f9e70cf17829e5"'));
assert(html.includes('href="https://pay.wiapy.com/6b0ff07ba3f9e70cf178c579"'));
assert(!html.includes('<dialog'));
assert(!html.includes('fonts.googleapis'));
const inline=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const context={window:{},document:{createElement:()=>({}),getElementsByTagName:()=>[{parentNode:{insertBefore(){}}}]}};
context.fbq=(...args)=>context.window.fbq(...args);
vm.runInNewContext(inline,context);
const queue=Array.from(context.window.fbq.queue,args=>Array.from(args));
assert.deepEqual(queue,[['set','autoConfig',false,'1000784222921167'],['init','1000784222921167'],['track','PageView']]);
assert(!html.includes('data-plan='));
for(const m of html.matchAll(/(?:src|href)="([^"?#]+)(?:[?#][^"]*)?"/g)){if(!/^(https?:|#)/.test(m[1]))assert(fs.existsSync('dist/'+m[1]),m[1]);}
console.log('Verified checkout links, local assets, and exactly one PageView event.');
