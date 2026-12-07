/* CICLUNE platform modules — uses the existing authenticated Supabase client and RLS. */
(() => {
  const el = id => document.getElementById(id);
  const setMessage = (id, message, error=false) => { const node=el(id); if(node){node.textContent=message;node.style.color=error?"var(--danger)":"var(--green)";} };
  const csvCell = value => '"' + String(value ?? '').replace(/"/g,'""') + '"';
  const downloadCsv = (filename, rows) => {
    const csv = rows.map(row=>row.map(csvCell).join(';')).join('\r\n');
    const blob = new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});
    const url = URL.createObjectURL(blob); const a=document.createElement('a');
    a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
  };
  const datePt = value => value ? new Date(value).toLocaleString('pt-BR') : '—';
  const text = value => escapeHtml(value ?? '');
  let extendedReady=false;

  function populatePointFilters(){
    if(!Array.isArray(allPoints)) return;
    const cities=[...new Set(allPoints.map(p=>p.city).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
    const materials=[...new Set(allPoints.flatMap(p=>String(p.materials||'').split(/[,;|]/).map(v=>v.trim()).filter(Boolean)))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
    const city=el('point-city-filter'), material=el('point-material-filter');
    if(city){const old=city.value;city.innerHTML='<option value="">Todas as cidades</option>'+cities.map(v=>'<option value="'+text(v)+'">'+text(v)+'</option>').join('');city.value=old;}
    if(material){const old=material.value;material.innerHTML='<option value="">Todos os materiais</option>'+materials.map(v=>'<option value="'+text(v)+'">'+text(v)+'</option>').join('');material.value=old;}
  }
  function renderFilteredPoints(){
    const q=(el('point-search')?.value||'').trim().toLocaleLowerCase('pt-BR');
    const city=el('point-city-filter')?.value||'', material=el('point-material-filter')?.value||'';
    const list=(allPoints||[]).filter(p=>{
      const hay=[p.name,p.city,p.neighborhood,p.address,p.materials].join(' ').toLocaleLowerCase('pt-BR');
      const accepted=String(p.materials||'').toLocaleLowerCase('pt-BR');
      return (!q||hay.includes(q))&&(!city||p.city===city)&&(!material||accepted.includes(material.toLocaleLowerCase('pt-BR')));
    });
    if(el('points-count'))el('points-count').textContent=list.length+' local(is)';
    if(!el('points-list'))return;
    el('points-list').innerHTML=list.length?list.map(p=>{
      const fallback='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([p.name,p.address,p.city].filter(Boolean).join(', '));
      const map=safeHttpUrl(p.map_url)||fallback;
      return '<article class="point-card"><h3>'+text(p.name)+'</h3><p>⌖ '+text([p.address,p.neighborhood,p.city].filter(Boolean).join(', '))+'</p><p>♻ '+text(p.materials||'Consulte os materiais aceitos no local')+'</p><a target="_blank" rel="noopener noreferrer" href="'+text(map)+'">Ver localização ↗</a><button type="button" class="map-point" data-map-point="'+text(p.id)+'">Mostrar no mapa</button><button type="button" class="report-point" data-report-point="'+text(p.id)+'">Informar problema</button></article>';
    }).join(''):'<div class="empty-state">Nenhum ponto encontrado com esses filtros.</div>';
  }
  async function refreshPointsExtended(){await loadPoints();populatePointFilters();renderFilteredPoints();}
  async function loadChallenges(){
    if(!db){el('challenge-list').innerHTML='<div class="empty-state">Entre na plataforma para consultar os desafios.</div>';return;}
    const {data,error}=await db.from('challenges').select('*').eq('active',true).order('created_at',{ascending:false});
    if(error){el('challenge-list').innerHTML='<div class="empty-state">Não foi possível carregar os desafios.</div>';return;}
    let joined=[];
    if(currentUser){const r=await db.from('challenge_participations').select('challenge_id,progress,completed_at').eq('user_id',currentUser.id);if(!r.error)joined=r.data||[];}
    const lookup=new Map(joined.map(x=>[x.challenge_id,x]));
    el('challenge-list').innerHTML=(data||[]).length?(data||[]).map(c=>{
      const p=lookup.get(c.id), ended=c.ends_at&&new Date(c.ends_at)<new Date();
      return '<article class="challenge-card"><span class="challenge-meta">DESAFIO CICLUNE · '+(c.reward_points||0)+' PONTOS</span><h3>'+text(c.title)+'</h3><p>'+text(c.description)+'</p><p class="muted">Meta: '+text(c.target_count)+' ação(ões)'+(c.ends_at?' · Até '+datePt(c.ends_at):'')+'</p>'+(p?'<span class="pill">'+(p.completed_at?'Concluído':'Inscrito · progresso '+p.progress+'/'+c.target_count)+'</span>':'<button class="btn btn-primary join-challenge" data-challenge="'+text(c.id)+'" '+(ended?'disabled':'')+'>Participar</button>')+'</article>';
    }).join(''):'<div class="empty-state">Novos desafios serão publicados em breve.</div>';
  }
  async function loadRewards(){
    if(!currentUser){el('eco-score').textContent='—';el('eco-score-caption').textContent='Entre na sua conta para consultar seus pontos.';el('reward-history').innerHTML='';return;}
    const {data,error}=await db.from('user_reward_ledger').select('points,reason,created_at').eq('user_id',currentUser.id).order('created_at',{ascending:false}).limit(20);
    if(error){el('eco-score').textContent='—';el('eco-score-caption').textContent='Pontuação indisponível no momento.';return;}
    const total=(data||[]).reduce((sum,r)=>sum+Number(r.points||0),0);
    el('eco-score').textContent=total.toLocaleString('pt-BR');
    el('eco-score-caption').textContent='Pontos registrados na sua conta.';
    el('reward-history').innerHTML=(data||[]).length?'<h4>Movimentações recentes</h4>'+(data||[]).map(r=>'<div class="history-item"><strong>'+(r.points>0?'+':'')+text(r.points)+' pontos</strong><span class="muted">'+text(r.reason)+' · '+datePt(r.created_at)+'</span></div>').join(''):'<p class="muted">Você ainda não possui movimentações.</p>';
  }
  async function loadPartners(){
    const {data,error}=await db.from('partner_profiles').select('*').eq('active',true).order('name');
    if(error){el('partner-list').innerHTML='<p class="muted">Parceiros indisponíveis no momento.</p>';return;}
    el('partner-list').innerHTML=(data||[]).length?(data||[]).map(p=>{const url=safeHttpUrl(p.website_url);return '<div class="partner-item"><strong>'+text(p.name)+'</strong><span class="muted">'+text([p.category,p.city].filter(Boolean).join(' · '))+'</span><p class="muted">'+text(p.description||'Parceiro da rede de sustentabilidade.')+'</p>'+(url?'<a href="'+text(url)+'" target="_blank" rel="noopener noreferrer">Acessar site ↗</a>':'')+'</div>';}).join(''):'<p class="muted">A rede de parceiros será divulgada em breve.</p>';
  }
  const CICLUNE_PIX_KEY='09745533106';
  async function loadPlans(){
    const {data,error}=await db.from('subscription_plans').select('*').eq('active',true).order('sort_order');
    if(error){el('plan-list').innerHTML='<div class="empty-state">Soluções indisponíveis.</div>';return;}
    el('plan-list').innerHTML=(data||[]).map(p=>{
      const monthly=Number(p.monthly_price||0);
      const price=monthly===0?'Gratuito':monthly.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+' / mês';
      const pix=monthly>0?'<div class="plan-payment"><span class="eyebrow">PAGAMENTO VIA PIX</span><strong>Chave Pix: '+CICLUNE_PIX_KEY+'</strong><button type="button" class="btn btn-secondary copy-pix" data-copy-pix="'+CICLUNE_PIX_KEY+'">Copiar chave Pix</button><p class="muted">Transfira o valor mensal do plano. A confirmação do pagamento e a ativação são feitas manualmente após conferência.</p></div>':'';
      return '<article class="plan-card"><span class="eyebrow">CICLUNE PARA ORGANIZAÇÕES</span><h3>'+text(p.name)+'</h3><p>'+text(p.description)+'</p><div class="plan-price">'+price+'</div><ul>'+((p.features||[]).map(v=>'<li>'+text(v)+'</li>').join(''))+'</ul>'+pix+'<button type="button" class="btn btn-primary plan-contact" data-plan="'+text(p.code)+'">Solicitar proposta ↗</button><p class="muted">Preencha seus dados para receber uma proposta comercial.</p></article>';
    }).join('');
  }
  async function loadCommercialLeads(){
    if(!isAdmin)return;
    const {data,error}=await db.from('commercial_leads').select('*').order('created_at',{ascending:false}).limit(300);
    if(error){el('admin-commercial-leads').textContent='Não foi possível carregar as solicitações comerciais.';return;}
    const statuses=['Novo','Em contato','Proposta enviada','Em negociação','Fechado','Não convertido'];
    el('admin-commercial-leads').innerHTML=(data||[]).length?'<table><thead><tr><th>Organização / contato</th><th>Tipo e local</th><th>Necessidade</th><th>Recebida</th><th>Andamento e proposta</th></tr></thead><tbody>'+(data||[]).map(r=>'<tr><td><strong>'+text(r.company_name)+'</strong><br>'+text(r.contact_name)+'<br><a href="mailto:'+text(r.email)+'">'+text(r.email)+'</a>'+(r.phone?'<br>'+text(r.phone):'')+'</td><td>'+text(r.organization_type)+'<br>'+text(r.city)+' / '+text(r.state)+'</td><td>Plano: '+text(r.plan_code||'A definir')+'<br>Pontos: '+text(r.collection_points)+'<br>Volume: '+text(r.estimated_volume||'Não informado')+'<br>'+text((r.services||[]).join(', '))+'<br>'+text(r.details||'')+'</td><td>'+datePt(r.created_at)+'</td><td><select data-lead-status="'+text(r.id)+'">'+statuses.map(s=>'<option '+(s===r.status?'selected':'')+'>'+s+'</option>').join('')+'</select><label class="lead-admin-field">Valor proposto (R$)<input data-lead-quote="'+text(r.id)+'" type="number" min="0" step="0.01" value="'+text(r.quoted_amount??'')+'" placeholder="Não definido"></label><label class="lead-admin-field">Observações internas<textarea data-lead-notes="'+text(r.id)+'" rows="2" maxlength="2000">'+text(r.admin_notes||'')+'</textarea></label><button type="button" class="btn btn-primary save-commercial-lead" data-lead-save="'+text(r.id)+'">Salvar atualização</button></td></tr>').join('')+'</tbody></table>':'<p class="muted">Nenhuma solicitação comercial recebida ainda.</p>';
  }
  async function saveCommercialLead(id){
    if(!isAdmin)return;
    const row=el('admin-commercial-leads').querySelector('[data-lead-save="'+id+'"]')?.closest('tr');
    if(!row)return;
    const rawQuote=row.querySelector('[data-lead-quote]')?.value.trim()||'';
    const quote=rawQuote===''?null:Number(rawQuote);
    if(quote!==null&&(!Number.isFinite(quote)||quote<0)){toast('Informe um valor de proposta válido.');return;}
    const status=row.querySelector('[data-lead-status]')?.value;
    const notes=row.querySelector('[data-lead-notes]')?.value.trim()||'';
    const {error}=await db.from('commercial_leads').update({status,quoted_amount:quote,admin_notes:notes}).eq('id',id);
    if(error){toast('Não foi possível salvar a solicitação.');return;}
    toast('Solicitação comercial atualizada.');
    await loadCommercialLeads();
  }
  async function loadAnalytics(){
    if(!isAdmin)return;
    const specs=[
      ['profiles','Usuários'],['electronics','Descartes'],['collection_points','Pontos ativos'],['collection_point_reports','Denúncias pendentes'],['commercial_leads','Orçamentos']
    ];
    const results=await Promise.all(specs.map(([table])=>db.from(table).select('id',{count:'exact',head:true}).match(table==='collection_points'?{active:true}:table==='collection_point_reports'?{status:'Pendente'}:{})));
    el('analytics-grid').innerHTML=specs.map(([table,label],i)=>'<div class="stat-tile"><strong>'+((results[i].error)?'—':Number(results[i].count||0).toLocaleString('pt-BR'))+'</strong><span>'+label+'</span></div>').join('');
  }
  async function loadReports(){
    if(!isAdmin)return;
    const {data,error}=await db.from('collection_point_reports').select('*,collection_points(name,city),profiles(full_name,email)').order('created_at',{ascending:false}).limit(250);
    if(error){el('admin-reports').textContent='Não foi possível carregar as denúncias.';return;}
    const statuses=['Pendente','Em análise','Resolvido','Improcedente'];
    el('admin-reports').innerHTML=(data||[]).length?'<table><thead><tr><th>Ponto</th><th>Motivo</th><th>Relato</th><th>Usuário</th><th>Status</th></tr></thead><tbody>'+(data||[]).map(r=>'<tr><td>'+text(r.collection_points?.name)+'<br><small>'+text(r.collection_points?.city)+'</small></td><td>'+text(r.reason)+'</td><td>'+text(r.description)+'</td><td>'+text(r.profiles?.full_name||r.profiles?.email)+'</td><td><select class="report-status" data-report="'+text(r.id)+'">'+statuses.map(s=>'<option '+(s===r.status?'selected':'')+'>'+s+'</option>').join('')+'</select></td></tr>').join('')+'</tbody></table>':'<p class="muted">Nenhuma denúncia recebida.</p>';
  }
  async function loadOrganizations(){
    if(!isAdmin)return;
    const {data,error}=await db.from('organizations').select('id,name,slug,plan_code,status,created_at').order('created_at',{ascending:false});
    if(error){el('organization-list').textContent='Não foi possível carregar organizações.';return;}
    const selector=el('point-organization');if(selector){const previous=selector.value;selector.innerHTML='<option value="">CICLUNE geral</option>'+(data||[]).filter(o=>o.status==='active').map(o=>'<option value="'+text(o.id)+'">'+text(o.name)+'</option>').join('');selector.value=previous;}
    const memberSelector=el('member-org-admin');if(memberSelector){const oldMember=memberSelector.value;memberSelector.innerHTML=(data||[]).filter(o=>o.status==='active').map(o=>'<option value="'+text(o.id)+'">'+text(o.name)+'</option>').join('');memberSelector.value=oldMember;}
    el('organization-list').innerHTML=(data||[]).length?'<div class="table-wrap"><table><thead><tr><th>Organização</th><th>Plano</th><th>Status</th><th>Identificador</th></tr></thead><tbody>'+(data||[]).map(o=>'<tr><td>'+text(o.name)+'</td><td>'+text(o.plan_code)+'</td><td>'+text(o.status)+'</td><td>'+text(o.slug)+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted">Nenhuma organização cadastrada.</p>';
  }

  async function loadChallengeParticipants(){
    if(!isAdmin)return;
    const {data,error}=await db.from('challenge_participations').select('id,user_id,progress,completed_at,challenges(title,target_count,reward_points),profiles(full_name,email)').order('created_at',{ascending:false}).limit(300);
    if(error){el('challenge-participants').textContent='Não foi possível carregar participantes.';return;}
    el('challenge-participants').innerHTML=(data||[]).length?'<table><thead><tr><th>Desafio</th><th>Participante</th><th>Progresso</th><th>Situação</th><th>Ação</th></tr></thead><tbody>'+(data||[]).map(p=>'<tr><td>'+text(p.challenges?.title)+'</td><td>'+text(p.profiles?.full_name||p.profiles?.email)+'</td><td>'+text(p.progress)+' / '+text(p.challenges?.target_count)+'</td><td>'+(p.completed_at?'Concluído':'Em andamento')+'</td><td>'+(p.completed_at?'—':'<button class="text-button complete-challenge" data-participation="'+text(p.id)+'" data-user="'+text(p.user_id)+'" data-target="'+text(p.challenges?.target_count)+'" data-points="'+text(p.challenges?.reward_points)+'" data-title="'+text(p.challenges?.title)+'">Concluir e premiar</button>')+'</td></tr>').join('')+'</tbody></table>':'<p class="muted">Ainda não há participantes inscritos.</p>';
  }

  async function loadAdminExtended(){if(!isAdmin)return;await Promise.all([loadAnalytics(),loadReports(),loadOrganizations(),loadChallengeParticipants(),loadCommercialLeads()]);}
  async function exportAdminCsv(){
    if(!isAdmin)return;
    setMessage('export-message','Preparando exportação...');
    const [e,p,r]=await Promise.all([
      db.from('electronics').select('id,user_id,device_type,quantity,condition,city,neighborhood,status,created_at').order('created_at',{ascending:false}).limit(10000),
      db.from('collection_points').select('id,name,city,neighborhood,address,materials,map_url,active,created_at').order('city').limit(10000),
      db.from('collection_point_reports').select('id,point_id,reporter_id,reason,description,status,created_at').order('created_at',{ascending:false}).limit(10000)
    ]);
    const failed=[e,p,r].find(x=>x.error);if(failed){setMessage('export-message','Falha ao consultar dados. Verifique permissões e tente novamente.',true);return;}
    const rows=[['TIPO','ID','REFERÊNCIA','DETALHE 1','DETALHE 2','STATUS','DATA']];
    (e.data||[]).forEach(x=>rows.push(['Descarte',x.id,x.user_id,x.device_type+' x'+x.quantity,x.city+' / '+(x.neighborhood||''),x.status,x.created_at]));
    (p.data||[]).forEach(x=>rows.push(['Ponto',x.id,x.name,x.address,x.city+' / '+(x.neighborhood||''),x.active?'Ativo':'Inativo',x.created_at]));
    (r.data||[]).forEach(x=>rows.push(['Denúncia',x.id,x.point_id,x.reason,x.description,x.status,x.created_at]));
    downloadCsv('ciclune-relatorio-'+new Date().toISOString().slice(0,10)+'.csv',rows);
    setMessage('export-message','Arquivo CSV gerado com '+(rows.length-1)+' registro(s).');
  }
  async function exportAdminPdf(){
    if(!isAdmin)return;
    setMessage('export-message','Gerando relatório para impressão...');
    const [e,p,r]=await Promise.all([
      db.from('electronics').select('id,status,device_type,quantity,city,created_at').order('created_at',{ascending:false}).limit(5000),
      db.from('collection_points').select('name,city,active').order('city').limit(5000),
      db.from('collection_point_reports').select('reason,status,created_at').order('created_at',{ascending:false}).limit(5000)
    ]);
    if([e,p,r].some(x=>x.error)){setMessage('export-message','Não foi possível montar o relatório.',true);return;}
    const w=window.open('','_blank');if(!w){setMessage('export-message','Permita a abertura de janelas para gerar o PDF.',true);return;}
    const esc=text;
    w.document.write('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Relatório CICLUNE</title><style>body{font:14px Arial;color:#17251b;padding:30px}h1,h2{color:#246b39}table{border-collapse:collapse;width:100%;margin:12px 0 28px}td,th{border:1px solid #ccd8cc;padding:7px;text-align:left;font-size:12px}small{color:#566}</style><h1>CICLUNE — Relatório administrativo</h1><p>Gerado em '+new Date().toLocaleString('pt-BR')+'</p><h2>Indicadores</h2><p>Descartes: '+e.data.length+' · Pontos cadastrados: '+p.data.length+' · Denúncias: '+r.data.length+'</p><h2>Descartes</h2><table><tr><th>Item</th><th>Quantidade</th><th>Cidade</th><th>Status</th><th>Data</th></tr>'+e.data.map(x=>'<tr><td>'+esc(x.device_type)+'</td><td>'+x.quantity+'</td><td>'+esc(x.city)+'</td><td>'+esc(x.status)+'</td><td>'+esc(datePt(x.created_at))+'</td></tr>').join('')+'</table><h2>Pontos de coleta</h2><table><tr><th>Nome</th><th>Cidade</th><th>Status</th></tr>'+p.data.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.city)+'</td><td>'+(x.active?'Ativo':'Inativo')+'</td></tr>').join('')+'</table><h2>Denúncias</h2><table><tr><th>Motivo</th><th>Status</th><th>Data</th></tr>'+r.data.map(x=>'<tr><td>'+esc(x.reason)+'</td><td>'+esc(x.status)+'</td><td>'+esc(datePt(x.created_at))+'</td></tr>').join('')+'</table><script>window.onload=()=>window.print()<\/script></html>');
    w.document.close();setMessage('export-message','Relatório aberto. Escolha “Salvar como PDF” na impressão.');
  }

  let activeTenantId=null;
  async function applyTenantBranding(){
    const slug=new URLSearchParams(window.location.search).get('org');
    if(!slug)return;
    const {data,error}=await db.from('organizations').select('id,name,logo_url,brand_color,status').eq('slug',slug).eq('status','active').maybeSingle();
    if(error||!data)return;
    activeTenantId=data.id;
    const color=/^#[0-9a-f]{6}$/i.test(data.brand_color||'')?data.brand_color:'#9bdc55';
    document.documentElement.style.setProperty('--green',color);
    document.querySelectorAll('.brand-name').forEach(node=>node.textContent=data.name);
    const logo=safeHttpUrl(data.logo_url);
    if(logo)document.querySelectorAll('.brand-symbol').forEach(node=>node.src=logo);
    document.title=data.name+' | CICLUNE';
  }
  let myOrganizations=[];
  async function loadOrgPoints(){
    const orgId=el('member-org-select')?.value;
    if(!orgId)return;
    const org=myOrganizations.find(x=>x.organization_id===orgId);
    const canEdit=org&&['owner','admin','editor'].includes(org.role);
    show('org-point-form',!!canEdit);
    const {data,error}=await db.from('collection_points').select('id,name,city,address,active,map_url').eq('organization_id',orgId).order('created_at',{ascending:false});
    if(error){el('org-points-list').textContent='Não foi possível carregar os pontos desta organização.';return;}
    el('org-points-list').innerHTML=(data||[]).length?'<div class="table-wrap"><table><thead><tr><th>Ponto</th><th>Endereço</th><th>Status</th><th>Ação</th></tr></thead><tbody>'+(data||[]).map(p=>'<tr><td>'+text(p.name)+'</td><td>'+text(p.address)+' · '+text(p.city)+'</td><td>'+(p.active?'Ativo':'Inativo')+'</td><td>'+(canEdit&&p.active?'<button class="text-button deactivate-org-point" data-point="'+text(p.id)+'">Desativar</button>':'—')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted">Ainda não há pontos cadastrados nesta organização.</p>';
  }
  async function loadMyOrganizations(){
    if(!currentUser){show('org-area',false);return;}
    const {data,error}=await db.from('organization_memberships').select('organization_id,role,organizations(id,name,slug,status)').eq('user_id',currentUser.id);
    if(error||!data?.length){show('org-area',false);return;}
    myOrganizations=data.filter(m=>m.organizations).map(m=>({...m,...m.organizations}));
    if(!myOrganizations.length){show('org-area',false);return;}
    show('org-area',true);
    el('org-area-title').textContent=myOrganizations.length===1?myOrganizations[0].name:'Minhas organizações';
    const select=el('member-org-select'),old=select.value;
    select.innerHTML=myOrganizations.map(o=>'<option value="'+text(o.organization_id)+'">'+text(o.name)+' · '+text(o.role)+'</option>').join('');
    if(myOrganizations.some(o=>o.organization_id===old))select.value=old;
    await loadOrgPoints();
  }

  async function initEvents(){
    if(extendedReady)return;extendedReady=true;
    const menu=el('menu-toggle'),topbar=document.querySelector('.topbar'),nav=el('main-nav');
    const closeMenu=()=>{topbar?.classList.remove('menu-open');menu?.setAttribute('aria-expanded','false');menu?.setAttribute('aria-label','Abrir menu');};
    menu?.addEventListener('click',()=>{const opened=topbar?.classList.toggle('menu-open')||false;menu.setAttribute('aria-expanded',String(opened));menu.setAttribute('aria-label',opened?'Fechar menu':'Abrir menu');});
    nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
    document.addEventListener('click',e=>{if(topbar?.classList.contains('menu-open')&&!topbar.contains(e.target))closeMenu();});
    el('solutions-signup')?.addEventListener('click',()=>el('signup-open')?.click());
    el('plan-list')?.addEventListener('click',async e=>{
      const pix=e.target.closest('[data-copy-pix]');
      if(pix){try{await navigator.clipboard.writeText(pix.dataset.copyPix);toast('Chave Pix copiada!');}catch{toast('Não foi possível copiar automaticamente. Selecione a chave Pix exibida no plano.');}return;}
      const b=e.target.closest('[data-plan]');if(!b)return;const select=el('lead-plan');if(select)select.value=b.dataset.plan;el('commercial-request')?.scrollIntoView({behavior:'smooth',block:'start'});
    });
    el('commercial-request-form')?.addEventListener('submit',async e=>{
      e.preventDefault();
      if(!db){setMessage('commercial-request-message','O formulário está temporariamente indisponível. Tente novamente mais tarde.',true);return;}
      if(el('lead-website')?.value.trim())return;
      const services=[...e.target.querySelectorAll('input[name="lead-services"]:checked')].map(x=>x.value);
      const payload={
        company_name:el('lead-company').value.trim(),contact_name:el('lead-contact').value.trim(),
        email:el('lead-email').value.trim(),phone:el('lead-phone').value.trim()||null,
        organization_type:el('lead-type').value,city:el('lead-city').value.trim(),
        state:el('lead-state').value.trim().toUpperCase(),collection_points:Number(el('lead-points').value||0),
        estimated_volume:el('lead-volume').value||null,services,plan_code:el('lead-plan').value||null,
        details:el('lead-details').value.trim()||null
      };
      const submit=e.target.querySelector('button[type="submit"]');submit.disabled=true;setMessage('commercial-request-message','Enviando sua solicitação...');
      const {error}=await db.from('commercial_leads').insert(payload);
      submit.disabled=false;
      if(error){setMessage('commercial-request-message','Não foi possível enviar agora. Confira os campos e tente novamente.',true);return;}
      e.target.reset();setMessage('commercial-request-message','Solicitação recebida! Nossa equipe poderá analisar suas necessidades e entrar em contato.');toast('Solicitação comercial enviada.');
    });
    el('refresh-commercial-leads')?.addEventListener('click',loadCommercialLeads);
    el('admin-commercial-leads')?.addEventListener('click',e=>{const b=e.target.closest('[data-lead-save]');if(b)saveCommercialLead(b.dataset.leadSave);});
    el('point-city-filter')?.addEventListener('change',renderFilteredPoints);
    el('point-material-filter')?.addEventListener('change',renderFilteredPoints);
    el('point-search')?.addEventListener('input',renderFilteredPoints);
    el('guide-search')?.addEventListener('input',e=>{const q=e.target.value.toLocaleLowerCase('pt-BR');document.querySelectorAll('[data-guide]').forEach(card=>card.classList.toggle('hidden',!card.dataset.guide.includes(q)&&!card.textContent.toLocaleLowerCase('pt-BR').includes(q)));});
    el('points-list')?.addEventListener('click',e=>{const b=e.target.closest('[data-map-point]');if(!b)return;const p=(allPoints||[]).find(x=>x.id===b.dataset.mapPoint);if(!p)return;const query=[p.name,p.address,p.city].filter(Boolean).join(', ');const frame=el('point-map-frame');frame.src='https://maps.google.com/maps?q='+encodeURIComponent(query)+'&output=embed';frame.hidden=false;el('point-map').scrollIntoView({behavior:'smooth',block:'center'});});
    el('points-list')?.addEventListener('click',e=>{const b=e.target.closest('[data-report-point]');if(!b)return;if(!currentUser){toast('Entre na sua conta para informar um problema.');openAuth('login');return;}el('report-point-id').value=b.dataset.reportPoint;el('report-message').textContent='';el('report-form').reset();el('report-point-id').value=b.dataset.reportPoint;show('report-modal');});
    el('report-close')?.addEventListener('click',()=>show('report-modal',false));
    el('report-modal')?.addEventListener('click',e=>{if(e.target.id==='report-modal')show('report-modal',false);});
    el('report-form')?.addEventListener('submit',async e=>{e.preventDefault();if(!currentUser){openAuth('login');return;}setMessage('report-message','Enviando...');
      const payload={point_id:el('report-point-id').value,reporter_id:currentUser.id,reason:el('report-reason').value,description:el('report-description').value.trim()};
      const {error}=await db.from('collection_point_reports').insert(payload);
      if(error){setMessage('report-message','Não foi possível enviar. Tente novamente.',true);return;}
      setMessage('report-message','Denúncia enviada para análise.');toast('Obrigado por ajudar a atualizar a CICLUNE.');setTimeout(()=>show('report-modal',false),1100);
    });
    el('member-org-select')?.addEventListener('change',loadOrgPoints);
    el('org-points-list')?.addEventListener('click',async e=>{const b=e.target.closest('[data-point]');if(!b)return;const {error}=await db.from('collection_points').update({active:false}).eq('id',b.dataset.point);if(error){toast('Não foi possível desativar o ponto.');return;}toast('Ponto desativado.');await loadOrgPoints();await refreshPointsExtended();});
    el('org-point-form')?.addEventListener('submit',async e=>{e.preventDefault();const orgId=el('member-org-select').value;const payload={organization_id:orgId,name:el('member-point-name').value.trim(),city:el('member-point-city').value.trim(),neighborhood:el('member-point-neighborhood').value.trim(),address:el('member-point-address').value.trim(),materials:el('member-point-materials').value.trim(),map_url:el('member-point-url').value.trim()||null,active:true};const {error}=await db.from('collection_points').insert(payload);if(error){setMessage('member-point-message','Não foi possível cadastrar. Verifique sua permissão.',true);return;}e.target.reset();setMessage('member-point-message','Ponto cadastrado.');await loadOrgPoints();await refreshPointsExtended();});
    el('challenge-list')?.addEventListener('click',async e=>{const b=e.target.closest('[data-challenge]');if(!b)return;if(!currentUser){toast('Entre na sua conta para participar.');openAuth('login');return;}b.disabled=true;
      const {error}=await db.from('challenge_participations').insert({challenge_id:b.dataset.challenge,user_id:currentUser.id,progress:0});
      if(error){toast(error.code==='23505'?'Você já está participando deste desafio.':'Não foi possível participar agora.');b.disabled=false;return;}toast('Inscrição confirmada!');await loadChallenges();
    });
    el('report-close')?.addEventListener('click',()=>show('report-modal',false));
    el('refresh-analytics')?.addEventListener('click',loadAdminExtended);
    el('refresh-reports')?.addEventListener('click',loadReports);
    el('refresh-participants')?.addEventListener('click',loadChallengeParticipants);
    el('challenge-participants')?.addEventListener('click',async e=>{const b=e.target.closest('[data-participation]');if(!b)return;b.disabled=true;const now=new Date().toISOString();const upd=await db.from('challenge_participations').update({progress:Number(b.dataset.target),completed_at:now}).eq('id',b.dataset.participation).select('id').single();if(upd.error){toast('Não foi possível concluir o desafio.');b.disabled=false;return;}const award=await db.from('user_reward_ledger').insert({user_id:b.dataset.user,points:Number(b.dataset.points),reason:'Conclusão do desafio: '+b.dataset.title,awarded_by:currentUser.id});if(award.error){await db.from('challenge_participations').update({progress:0,completed_at:null}).eq('id',b.dataset.participation);toast('A premiação falhou; a conclusão foi revertida.');await loadChallengeParticipants();return;}toast('Desafio concluído e pontos creditados!');await loadChallengeParticipants();});
    el('export-csv')?.addEventListener('click',exportAdminCsv);
    el('export-pdf')?.addEventListener('click',exportAdminPdf);
    el('api-docs-btn')?.addEventListener('click',()=>window.open('https://supabase.com/docs/guides/api','_blank','noopener'));
    el('admin-reports')?.addEventListener('change',async e=>{const b=e.target.closest('[data-report]');if(!b)return;const {error}=await db.from('collection_point_reports').update({status:b.value,reviewed_by:currentUser.id,reviewed_at:new Date().toISOString()}).eq('id',b.dataset.report);if(error){toast('Não foi possível atualizar a denúncia.');return;}toast('Denúncia atualizada.');await loadReports();});
    el('challenge-form')?.addEventListener('submit',async e=>{e.preventDefault();if(!isAdmin)return;const payload={title:el('challenge-title').value.trim(),target_count:Number(el('challenge-target').value),reward_points:Number(el('challenge-reward').value),description:el('challenge-description').value.trim(),active:true};const {error}=await db.from('challenges').insert(payload);if(error){setMessage('challenge-message','Falha ao publicar desafio.',true);return;}e.target.reset();el('challenge-target').value=1;el('challenge-reward').value=10;setMessage('challenge-message','Desafio publicado.');await loadChallenges();});
    el('partner-form')?.addEventListener('submit',async e=>{e.preventDefault();if(!isAdmin)return;const payload={name:el('partner-name').value.trim(),category:el('partner-category').value.trim(),city:el('partner-city').value.trim(),website_url:el('partner-url').value.trim()||null,description:el('partner-description').value.trim(),active:true};const {error}=await db.from('partner_profiles').insert(payload);if(error){setMessage('partner-message','Falha ao cadastrar parceiro.',true);return;}e.target.reset();setMessage('partner-message','Parceiro cadastrado.');await loadPartners();});
    el('organization-form')?.addEventListener('submit',async e=>{e.preventDefault();if(!isAdmin)return;setMessage('org-message','Criando organização...');const {data:user,error:userErr}=await db.from('profiles').select('id').eq('email',el('org-owner-email').value.trim()).maybeSingle();if(userErr||!user){setMessage('org-message','Não encontrei uma conta com esse e-mail. O responsável precisa se cadastrar primeiro.',true);return;}
      const {data:org,error}=await db.from('organizations').insert({name:el('org-name').value.trim(),slug:el('org-slug').value.trim(),description:el('org-description').value.trim(),brand_color:el('org-brand-color').value,logo_url:el('org-logo-url').value.trim()||null,plan_code:el('org-plan').value,status:'active'}).select('id').single();
      if(error){setMessage('org-message','Não foi possível criar. Verifique se o identificador já está em uso.',true);return;}
      const membership=await db.from('organization_memberships').insert({organization_id:org.id,user_id:user.id,role:'owner'});
      if(membership.error){await db.from('organizations').delete().eq('id',org.id);setMessage('org-message','A organização não foi concluída porque não foi possível atribuir o responsável.',true);return;}
      e.target.reset();setMessage('org-message','Organização criada e responsável vinculado.');await loadOrganizations();
    });

    el('org-member-form')?.addEventListener('submit',async e=>{e.preventDefault();if(!isAdmin)return;const {data:user,error:userErr}=await db.from('profiles').select('id').eq('email',el('member-email').value.trim()).maybeSingle();if(userErr||!user){setMessage('org-member-message','Conta não encontrada. O usuário precisa se cadastrar primeiro.',true);return;}const {error}=await db.from('organization_memberships').upsert({organization_id:el('member-org-admin').value,user_id:user.id,role:el('member-role').value},{onConflict:'organization_id,user_id'});if(error){setMessage('org-member-message','Não foi possível vincular o membro.',true);return;}e.target.reset();setMessage('org-member-message','Membro vinculado à organização.');await loadOrganizations();});
    el('reward-form')?.addEventListener('submit',async e=>{e.preventDefault();if(!isAdmin)return;const {data:user,error:userErr}=await db.from('profiles').select('id').eq('email',el('reward-email').value.trim()).maybeSingle();if(userErr||!user){setMessage('reward-message','Usuário não encontrado.',true);return;}const points=Number(el('reward-points').value);if(!Number.isInteger(points)||points===0){setMessage('reward-message','Informe uma quantidade inteira diferente de zero.',true);return;}const {error}=await db.from('user_reward_ledger').insert({user_id:user.id,points,reason:el('reward-reason').value.trim(),awarded_by:currentUser.id});if(error){setMessage('reward-message','Não foi possível registrar a pontuação.',true);return;}e.target.reset();setMessage('reward-message','Pontuação registrada.');});
  }
  async function refreshExtended(){
    if(!db)return;
    await refreshPointsExtended();
    await Promise.all([loadChallenges(),loadPartners(),loadPlans(),loadRewards()]);
    if(isAdmin)await loadAdminExtended();
  }
  const originalUpdateAccountUI=updateAccountUI;
  updateAccountUI=async function(){await originalUpdateAccountUI();if(db){if(currentUser)await Promise.all([loadChallenges(),loadRewards()]);await loadMyOrganizations();}if(db&&isAdmin)await loadAdminExtended();};
  const originalLoadPoints=loadPoints;
  loadPoints=async function(){await originalLoadPoints();if(activeTenantId)allPoints=(allPoints||[]).filter(p=>p.organization_id===activeTenantId);populatePointFilters();renderFilteredPoints();};
  document.addEventListener('DOMContentLoaded',async()=>{await initEvents();if(db)await refreshExtended();else{el('challenge-list').innerHTML='<div class="empty-state">Conecte sua conta para acessar os desafios.</div>';el('partner-list').innerHTML='<p class="muted">Conecte o banco para carregar parceiros.</p>';el('plan-list').innerHTML='<div class="empty-state">Conecte o banco para carregar soluções.</div>'; }});
})();
