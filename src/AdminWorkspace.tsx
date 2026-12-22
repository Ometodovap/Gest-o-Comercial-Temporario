import {useEffect,useMemo,useState} from 'react';
import type {FormEvent} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Assignment,Membership,Role,Team} from './types';
import AdminAudit from './AdminAudit';

type Props={
 client:SupabaseClient; companyId:string; companyName:string; userId:string;
 role:Role;teams:Team[];people:Membership[];assignments:Assignment[];
 onRefresh:()=>Promise<void>;
};
const roles:Record<Role,string>={seller:'Vendedor(a)',supervisor:'Supervisor(a)',manager:'Diretoria'};
const blankTeam={id:'',name:'',unit:'',supervisor:''};
type RpcArgs=Record<string,unknown>;
export default function AdminWorkspace({client,companyId,companyName,userId,role,teams,people,assignments,onRefresh}:Props){
 const canEdit=role==='manager';
 const [busy,setBusy]=useState(false);
 const [auditRefresh,setAuditRefresh]=useState(0);
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const [teamDraft,setTeamDraft]=useState({...blankTeam});
 const [assignmentTeam,setAssignmentTeam]=useState('');
 const [assignmentSeller,setAssignmentSeller]=useState('');
 const [assignmentActive,setAssignmentActive]=useState(true);
 const supervisors=useMemo(()=>people.filter(x=>x.company_id===companyId&&x.active&&x.role==='supervisor'),[people,companyId]);
 const sellers=useMemo(()=>people.filter(x=>x.company_id===companyId&&x.active&&x.role==='seller'),[people,companyId]);
 const visibleTeams=useMemo(()=>role==='manager'?teams:teams.filter(t=>t.supervisor_user_id===userId),[teams,role,userId]);
 useEffect(()=>{setError('');setNotice('');setTeamDraft({...blankTeam})},[companyId]);
 const name=(id:string|null)=>id?people.find(x=>x.user_id===id)?.display_name||'Usuário autorizado':'Não designado';
 async function runRpc(rpc:string,args:RpcArgs,success:string,after?:()=>void){
  if(!canEdit){setError('Operação reservada à diretoria.');return;}
  setBusy(true);setError('');setNotice('');
  try{
   const {error:rpcError}=await client.rpc(rpc,args);
   if(rpcError)throw new Error(rpcError.message);
   after?.();
   await onRefresh();
   setAuditRefresh(x=>x+1);
   setNotice(success);
  }catch(e){setError(e instanceof Error?e.message:String(e))}
  finally{setBusy(false)}
 }
 async function saveTeam(e:FormEvent){
  e.preventDefault();if(!teamDraft.name.trim())return;
  await runRpc('gc_admin_save_team',{
   p_company_id:companyId,p_team_id:teamDraft.id||null,p_name:teamDraft.name.trim(),
   p_unit_name:teamDraft.unit.trim(),p_supervisor_user_id:teamDraft.supervisor||null
  },'Stand atualizado. O histórico de fechamentos anteriores permanece associado ao stand original.',
  ()=>setTeamDraft({...blankTeam}));
 }
 async function saveAssignment(e:FormEvent){
  e.preventDefault();if(!assignmentTeam||!assignmentSeller)return;
  await runRpc('gc_admin_assign_seller',{
   p_company_id:companyId,p_team_id:assignmentTeam,p_seller_id:assignmentSeller,p_active:assignmentActive
  },assignmentActive?'Vendedor vinculado ao stand. O histórico não foi reescrito.':'Vínculo com o stand suspenso.');
 }
 function selectTeam(id:string){
  const t=teams.find(x=>x.id===id);
  setTeamDraft(t?{id:t.id,name:t.name,unit:t.unit_name,supervisor:t.supervisor_user_id||''}:{...blankTeam});
 }
 return <div className="gc-admin">
  <section className="panel">
   <h2>Estrutura e permissões — {companyName}</h2>
   <p>Piloto integrado ao GVS Core. Empresa e acessos são administrados na Gestão Central; esta área preserva a administração de stands e equipes.</p>
   <div className="mini-stats">
    <span>{visibleTeams.length} stand(s) visível(is)</span>
    <span>{people.filter(p=>p.active&&p.role==='seller').length} vendedor(es) visível(is)</span>
    <span>{people.filter(p=>p.active&&p.role==='supervisor').length} supervisor(es) visível(is)</span>
    <span>{canEdit?'Diretoria: edição autorizada':'Supervisão: consulta'}</span>
   </div>
   {error&&<div className="error" role="alert">{error}</div>}
   {notice&&<div className="success" role="status">{notice}</div>}
  </section>
  <section className="panel">
   <h2>Stands e responsáveis</h2>
   <p>Os vínculos históricos de produção são preservados quando um vendedor muda de equipe.</p>
   <div className="table-scroll"><table><thead><tr><th>Stand</th><th>Unidade</th><th>Supervisão</th><th>Vendedores ativos</th></tr></thead><tbody>
    {visibleTeams.map(t=><tr key={t.id}><td><b>{t.name}</b></td><td>{t.unit_name||'—'}</td><td>{name(t.supervisor_user_id)}</td><td>{assignments.filter(a=>a.team_id===t.id&&a.active).length}</td></tr>)}
    {visibleTeams.length===0&&<tr><td colSpan={4}>Nenhum stand atribuído a esta conta.</td></tr>}
   </tbody></table></div>
   {canEdit&&<form onSubmit={saveTeam} className="gc-admin-form">
    <h3>Cadastrar ou editar stand</h3>
    <div className="form-grid">
     <label>Registro<select value={teamDraft.id} onChange={e=>selectTeam(e.target.value)}><option value="">Novo stand</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
     <label>Nome do stand<input required minLength={2} maxLength={120} value={teamDraft.name} onChange={e=>setTeamDraft(s=>({...s,name:e.target.value}))} placeholder="Stand Shopping C"/></label>
     <label>Shopping / unidade<input maxLength={120} value={teamDraft.unit} onChange={e=>setTeamDraft(s=>({...s,unit:e.target.value}))}/></label>
     <label>Supervisor<select value={teamDraft.supervisor} onChange={e=>setTeamDraft(s=>({...s,supervisor:e.target.value}))}><option value="">Sem supervisor</option>{supervisors.map(m=><option key={m.user_id} value={m.user_id}>{m.display_name}</option>)}</select></label>
    </div>
    <button className="primary" disabled={busy}>Salvar stand</button>
   </form>}
  </section>
  <section className="panel">
   <h2>Equipe e funções</h2>
   <p>A Diretoria utiliza o máster existente do Core. Novos acessos e alterações de pessoas estão bloqueados nesta etapa do piloto.</p>
   <div className="table-scroll"><table><thead><tr><th>Nome</th><th>Função</th><th>Situação</th><th>Equipes ativas</th></tr></thead><tbody>
    {people.map(m=><tr key={m.user_id}><td>{m.display_name}</td><td>{roles[m.role]}</td><td>{m.active?'Ativo':'Suspenso'}</td><td>{assignments.filter(a=>a.seller_id===m.user_id&&a.active).map(a=>teams.find(t=>t.id===a.team_id)?.name||'Stand').join(', ')||'—'}</td></tr>)}
    {people.length===0&&<tr><td colSpan={4}>Nenhuma pessoa visível nesta empresa.</td></tr>}
   </tbody></table></div>
  </section>
  {canEdit&&<section className="panel">
   <h2>Vincular vendedor ao stand</h2>
   <p>Ao mudar o stand de um vendedor, a atribuição anterior é desativada. Os fechamentos históricos continuam associados ao stand original.</p>
   <form onSubmit={saveAssignment} className="gc-admin-form"><div className="form-grid">
    <label>Stand<select required value={assignmentTeam} onChange={e=>setAssignmentTeam(e.target.value)}><option value="">Selecione</option>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
    <label>Vendedor<select required value={assignmentSeller} onChange={e=>setAssignmentSeller(e.target.value)}><option value="">Selecione</option>{sellers.map(m=><option key={m.user_id} value={m.user_id}>{m.display_name}</option>)}</select></label>
    <label>Atribuição<select value={assignmentActive?'active':'inactive'} onChange={e=>setAssignmentActive(e.target.value==='active')}><option value="active">Ativar / transferir para este stand</option><option value="inactive">Suspender vínculo com este stand</option></select></label>
   </div><button className="primary" disabled={busy}>Salvar atribuição</button></form>
  </section>}
  {canEdit&&<AdminAudit client={client} companyId={companyId} refreshVersion={auditRefresh}/>}
  <section className="panel"><h2>Governança do piloto</h2>
   <p>As contas, convites e empresas são administrados exclusivamente na Gestão Central. Não utilize dados reais. As operações do piloto ficam registradas em auditoria privada.</p>
   <button className="secondary" type="button" onClick={()=>void onRefresh()} disabled={busy}>Atualizar estrutura da empresa</button>
  </section>
 </div>;
}
