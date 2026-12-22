const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const edge=fs.readFileSync(path.join(__dirname,'../supabase/functions/gc-invite-user/index.ts'),'utf8');
const sql=fs.readFileSync(path.join(__dirname,'../supabase/INVITE_HISTORY_V014.sql'),'utf8');
const ui=fs.readFileSync(path.join(__dirname,'../src/AdminWorkspace.tsx'),'utf8');

test('Core piloto: endpoint de convite responde 410 sem acesso a Auth ou a banco',()=>{
 assert.match(edge,/status:410/);
 assert.doesNotMatch(edge,/createClient|inviteUserByEmail|Deno\.env|service_role|\.from\(|\.rpc\(/i);
});
test('Core piloto: não há prévia, envio ou provisioning pela interface comercial',()=>{
 assert.doesNotMatch(ui,/gc-invite-user|previewInvite|sendInvite|gc_admin_save_member|gc_admin_create_company|gc_admin_rename_company/);
 assert.match(ui,/contas, convites e empresas são administrados exclusivamente na Gestão Central/);
});
test('v0.14: nova tabela não é consultável ou editável por usuários comuns',()=>{
 assert.match(sql,/ALTER TABLE public\.gc_invite_history ENABLE ROW LEVEL SECURITY/);
 assert.match(sql,/REVOKE ALL ON TABLE public\.gc_invite_history FROM PUBLIC, anon, authenticated/);
 assert.match(sql,/GRANT SELECT, INSERT, UPDATE ON TABLE public\.gc_invite_history TO service_role/);
 assert.match(sql,/CREATE UNIQUE INDEX gc_invite_one_active_email_per_company/);
 assert.doesNotMatch(sql,/CREATE POLICY .* ON public\.gc_invite_history/);
});
