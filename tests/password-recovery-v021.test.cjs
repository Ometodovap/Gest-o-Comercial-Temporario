const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const app=fs.readFileSync(path.join(__dirname,'../src/App.tsx'),'utf8');
const recovery=fs.readFileSync(path.join(__dirname,'../src/PasswordRecovery.tsx'),'utf8');
const mfa=fs.readFileSync(path.join(__dirname,'../src/MfaSecurity.tsx'),'utf8');

test('senha por email: solicitação ao Supabase e retorno seguro à aplicação',()=>{
 assert.match(recovery,/auth\.resetPasswordForEmail\(email\.trim\(\),\{redirectTo:RECOVERY_REDIRECT\}\)/);
 assert.match(recovery,/https:\/\/gest-o-comercial-temporario\.pages\.dev\//);
 assert.match(recovery,/Se este e-mail estiver cadastrado/);
 assert.doesNotMatch(recovery,/service_role|sb_secret_/);
});
test('senha por email: módulo central não recebe link nem altera senha',()=>{
 assert.match(app,/event==='PASSWORD_RECOVERY'/);
 assert.match(app,/detectSessionInUrl:false/);
 assert.match(app,/if\(recoveryMode\)return/);
 assert.doesNotMatch(app,/SetRecoveredPassword|auth\.updateUser|completeRecovery/);
 assert.match(app,/signOut\(\{scope:'local'\}\)/);
});
test('senha por email: login encaminha recuperação para a Gestão Central',()=>{
 assert.match(app,/Recupere sua senha na Gestão Central/);
 assert.doesNotMatch(app,/ForgotPassword|resetRequestOpen|resetPasswordForEmail/);
});
test('MFA: sem exigência ou pressão para autenticador de reserva',()=>{
 assert.doesNotMatch(mfa,/Cadastrar autenticador de reserva|Testar autenticador de reserva|apenas um autenticador verificado|canTestBackup/);
 assert.match(mfa,/Autenticação em duas etapas ativada nesta conta/);
 assert.match(mfa,/A autenticação em duas etapas é obrigatória/);
 assert.match(app,/mfaGate==='enroll'/);
 assert.match(mfa,/auth\.mfa\.challenge\(\{factorId/);
 assert.match(mfa,/auth\.mfa\.verify\(\{factorId/);
 assert.match(app,/requiresMfaChallenge/);
});
