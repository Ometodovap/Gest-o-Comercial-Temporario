// Gestão Comercial GVS — piloto central: convites geridos pelo Core.
// Não publicar esta função sem aprovação. Nenhuma chave ou operação Auth.
Deno.serve(() => new Response(JSON.stringify({error:"Convites desativados no piloto integrado. Utilize a Gestão Central do GVS Core."}),{status:410,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}}));
