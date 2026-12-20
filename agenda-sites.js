/* Agenda pública compartilhada com o aplicativo IBEA. */
(function(){
  const root=document.querySelector('[data-agenda-sites]');
  if(!root)return;
  const mode=root.dataset.agendaSites;
  const en=mode==='en';
  const api='https://vbneogbwpyooqcnnfvrx.supabase.co/rest/v1/ibea_agenda_sites?select=titulo,local,inicio&order=inicio.asc';
  const key='sb_publishable_sSMADwuRVqRsnPrYNrq8kw_cZY1igKd';
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
  const fmt=(date,options)=>new Intl.DateTimeFormat(en?'en-US':'pt-BR',{timeZone:'America/Recife',...options}).format(date);
  const aviso=root.querySelector('[data-agenda-more]');
  const message=text=>{root.replaceChildren(el('p',text));if(aviso)root.append(aviso);};
  async function refresh(){
    try{
      const resp=await fetch(api,{headers:{apikey:key},cache:'no-store'});
      if(!resp.ok)throw new Error('Agenda indisponível');
      const items=await resp.json();
      if(!Array.isArray(items))throw new Error('Agenda indisponível');
      if(!items.length){message(en?'New dates will be announced here.':'Novas apresentações serão anunciadas aqui.');return;}
      const frag=document.createDocumentFragment();
      for(const item of items){
        const date=new Date(item.inicio);
        if(!Number.isFinite(date.getTime()))continue;
        const title=en&&item.titulo==='Apresentação do Balé Popular do Recife'?'Balé Popular do Recife performance':item.titulo;
        const place=en&&item.local==='Evento particular'?'Private event':item.local;
        const time=fmt(date,{hour:'2-digit',minute:'2-digit',hour12:en});
        const day=fmt(date,{day:'2-digit'}),month=fmt(date,{month:'short'}).replace('.','').toUpperCase(),year=fmt(date,{year:'numeric'});
        if(mode==='ibea'){
          const wrap=el('div',undefined,'event'),badge=el('div',day,'date'),p=el('p');
          badge.append(el('small',month));p.append(el('strong',title+' · '+time),document.createElement('br'),document.createTextNode(place));
          wrap.append(badge,p);frag.append(wrap);
        }else{
          const article=el('article');article.append(el('span',(en?month+' '+day:day+' '+month)+' · '+year+' · '+time),el('h3',title),el('p',place));frag.append(article);
        }
      }
      root.replaceChildren(frag);if(aviso)root.append(aviso);
    }catch(e){message(en?'The schedule is temporarily unavailable. Please refresh.':'Agenda temporariamente indisponível. Atualize a página.');}
  }
  refresh();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
})();
