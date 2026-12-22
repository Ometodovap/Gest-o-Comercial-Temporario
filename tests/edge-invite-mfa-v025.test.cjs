const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../supabase/functions/gc-invite-user/index.ts'),'utf8');

test('Core piloto: rota de convites bloqueada independentemente de JWT ou flags',()=>{
 assert.match(src,/Deno\.serve\(\(\) => new Response/);
 assert.match(src,/status:410/);
 assert.match(src,/cache-control":"no-store"/);
 assert.doesNotMatch(src,/Deno\.env|createClient|inviteUserByEmail|auth\.admin|service_role/i);
});
