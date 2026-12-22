# Gestão Comercial GVS — piloto integrado (22/12/2026)

A migração autorizada foi aplicada ao Supabase central do GVS Core em 22/12/2026, versão `20261222212331`, mantendo o piloto original intocado. Não houve publicação, alteração de domínio, envio de e-mail ou alteração de Auth.

- 18 tabelas com RLS, 38 rotinas, 35 políticas, 18 triggers; 111 restrições originais + FK para a empresa central.
- Única empresa inicial: GVS Imóveis, pelo mesmo ID da Gestão Central. Único vínculo: máster ativo existente, Diretoria. Não foram criadas contas; 7 usuários Auth centrais preservados.
- Relatórios, oportunidades, equipes e convites começam vazios. Contas e dados fictícios antigos permanecem no piloto original.
- Zero tabelas e zero rotinas GC concedidas ao papel anon. Auditorias e convites internos permanecem fechados sem políticas de cliente.
- Verificação pontual, em transações de leitura com claims simuladas: AAL1 não vê vínculos; AAL2 do máster vê seu vínculo e consulta o feed vazio. Não equivale a login real.
- Máster central ainda não tinha TOTP verificado na data da instalação. Interface preparada para cadastramento voluntário, sem modificar fatores existentes. O acesso aos dados requer AAL2 e perfil máster ativo.
- Cadastro de empresa, alteração de nome, vínculo de usuários e convites neste piloto estão bloqueados; administração de identidade permanece centralizada. O módulo não publica nem altera senhas/e-mails.
- Perfis de vendedor/supervisor e operação multiempresa continuarão no legado durante esta fase; futura liberação pela Gestão Central requer definição explícita de produto/permissões e autorização de acessos.
- Frontend: usar a versão integrada do repositório `Ometodovap/Gest-o-Comercial-Temporario`, branch `release/gvs-core-gestao-comercial-pilot-20261222`. Configure as variáveis públicas de ambiente conforme `.env.example`. Não apontar a produção antiga para o Core sem uma publicação autorizada.
- Catálogo do Core: item Gestão Comercial permanece marcado como piloto, sem link de produção. Publicação e domínio/callback serão tratados em um único bloco de corte autorizado.

Não executar de novo a migração já registrada no Supabase central; arquivo incluído como fonte de verdade. Nenhuma repetição de homologações antigas foi feita.
