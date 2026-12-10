import assert from 'node:assert/strict';
const args=process.argv.slice(2);
assert.equal(args.length,1,'Usage: node scripts/check-release.mjs https://host/sgut-academy-public/');
const root=new URL(args[0]);
const request={redirect:'error',signal:AbortSignal.timeout(12000)};
const manifest=await fetch(new URL('release.json',root),request);
assert.equal(manifest.status,200);
const {routes,siteVersion}=await manifest.json();
assert(/^(?:v\d+\.\d+)(?:\.\d+)?$/.test(siteVersion));
assert.equal(new Set(routes).size,routes.length);
await Promise.all(routes.map(async route=>{
 assert(route.startsWith(root.pathname) && !route.includes('..'),route);
 const url=new URL(route,root);
 const response=await fetch(url,request);
 assert.equal(response.status,200,url.href);
 const html=await response.text();
 assert(html.includes('<main') && html.includes('<meta name="academy-release" content="'+siteVersion+'">'),url.href+' missing main or site version');
}));
console.log(routes.length+' routes returned 200 and contain '+siteVersion);
