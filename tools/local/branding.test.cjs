const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..');
test('absolute favicon URL resolves to the original hosting asset on all SPA paths',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.match(html,/<link[^>]+rel="icon"[^>]+href="\/favicon\.ico"/);
 const icon=fs.readFileSync(path.join(root,'public/favicon.ico'));assert.deepEqual([...icon.subarray(0,4)],[0,0,1,0]);assert.equal(crypto.createHash('sha256').update(icon).digest('hex'),'86c0a4a8a532bc68b2fd2bdc1593a0db55f9ef540a72e1033f9f1380f147e238');
 for(const route of ['/','/z-experience/avtorski','/en/blog'])assert.equal(new URL('/favicon.ico','https://events-z-vision.pages.dev'+route).pathname,'/favicon.ico');
});
test('header uses the original self-contained logo and footer retains original text branding',()=>{
 const header=fs.readFileSync(path.join(root,'src/components/Header.tsx'),'utf8');assert.match(header,/src="\/images\/main\/Events Z visioN logo1\.svg"/);
 const svg=fs.readFileSync(path.join(root,'public/images/main/Events Z visioN logo1.svg'),'utf8');for(const match of svg.matchAll(/(?:xlink:)?href="([^"]+)"/g))assert.ok(match[1].startsWith('data:')||match[1].startsWith('#'));
 assert.match(fs.readFileSync(path.join(root,'src/components/Footer.tsx'),'utf8'),/Events Z Vision \|/);
});


test('all existing footer payment logo references resolve to real assets',()=>{
 const footer=fs.readFileSync(path.join(root,'src/components/Footer.tsx'),'utf8');
 const sources=[...footer.matchAll(/src="(\/images\/payments\/[^"]+)"/g)].map(m=>m[1]);
 assert.equal(sources.length,3);
 for(const source of sources){const asset=fs.readFileSync(path.join(root,'public',source));assert.match(asset.toString('utf8'),/<svg/);}
});
