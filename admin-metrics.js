(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = $('metrics');
  const zone = 'Europe/Helsinki';
  const format = new Intl.NumberFormat('fi-FI',{maximumFractionDigits:2});
  const dayKey = date => date.toLocaleDateString('sv-SE',{timeZone:zone});
  const element = (tag,text,cls) => {
    const node = document.createElement(tag);
    if(text != null) node.textContent = text;
    if(cls) node.className = cls;
    return node;
  };
  const svg = (name,attrs,parent) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg',name);
    for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    parent.append(node);
    return node;
  };
  const icons = {
    phone:'M7 2h10v20H7z M11 19h2',
    desktop:'M2 4h20v13H2z M12 17v4 M7 21h10',
    tablet:'M4 2h16v20H4z M11 19h2',
    other:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'
  };
  function bar(parent,label,percent,detail,icon){
    const row=element('div',null,'mx-line'), title=element('strong',label);
    if(icon){
      const shape=svg('svg',{viewBox:'0 0 24 24','aria-hidden':true},title);
      svg('path',{d:icons[icon],stroke:'currentColor','stroke-width':1.7,fill:'none','stroke-linejoin':'round'},shape);
      title.prepend(shape);
    }
    const tone=icon||percent>=90?'red':percent>=70?'amber':'green';
    const number=element('b',percent==null?'–':format.format(percent)+' %');
    number.style.color='var(--'+tone+')';
    row.append(title,number);
    parent.append(row);
    if(detail) parent.append(element('small',detail));
    const track=element('div',null,'mx-track'), fill=element('i');
    fill.style.width=Math.min(100,percent||0)+'%';
    fill.style.background=tone==='amber'?'#e5b020':number.style.color;
    track.append(fill);
    parent.append(track);
  }
  let generation=0, period=7, rows=[], today, refresh;
  function usage(data){
    const box=$('mx-usage');
    box.replaceChildren();
    let latest=0;
    for(const [provider,key,label,unit] of [
      ['Supabase','database','Tietokanta','MB'],['Cloudflare','workers','Workers-pyynnöt','kpl'],
      ['GitHub','actions','Actions','min'],['Google','gmail','Gmail API','yksikköä']
    ]){
      const group=element('div');
      group.append(element('h3',provider));
      const item=data.find(v=>v?.key===key);
      if(item && Number.isFinite(item.used) && item.used>=0 && Number.isFinite(item.limit) && item.limit>0 && Date.parse(item.at)>0){
        latest=Math.max(latest,Date.parse(item.at));
        bar(group,provider+' · '+label,Math.floor(item.used/item.limit*10000)/100,
          format.format(item.used)+' / '+format.format(item.limit)+' '+unit);
      }else group.append(element('strong',label),element('p','Tietoa ei saatavilla'));
      box.append(group);
    }
    $('mx-time').textContent=latest?'Päivitetty '+new Date(latest).toLocaleString('fi-FI',{timeZone:zone}):'Päivitysaikaa ei saatavilla';
  }
  const chart=$('mx-chart'), output=$('mx-value');
  function plot(){
    if(root.hidden) return;
    const days=Array.from({length:period},(_,i)=>new Date(Date.parse(today)+86400000*(i-period+1)).toISOString().slice(0,10));
    const selected=rows.filter(r=>days.includes(r.day)&&r.view==='home');
    const devices=$('mx-devices');
    devices.replaceChildren();
    const counts=Object.entries({phone:'Puhelimet',desktop:'Tietokoneet',tablet:'Tabletit',other:'Muut tai tuntemattomat'})
      .map(([key,label])=>({key,label,n:selected.reduce((sum,r)=>sum+(Number.isSafeInteger(r.devices?.[key])&&r.devices[key]>=0?r.devices[key]:0),0)}))
      .sort((a,b)=>b.n-a.n);
    const total=counts.reduce((sum,r)=>sum+r.n,0);
    if(!total) devices.append(element('p','Laitetietoja ei saatavilla.'));
    for(const d of counts) bar(devices,d.label,total?100*d.n/total:null,null,d.key);
    chart.replaceChildren();
    output.textContent='';
    if(!selected.length){ output.textContent='Ei käyntitietoja tältä ajalta.'; return; }
    const values=days.map(day=>selected.find(r=>r.day===day)?.views);
    const w=Math.max(180,chart.clientWidth), left=Math.min(80,Math.max(36,String(Math.max(...selected.map(r=>r.views))).length*8+9));
    const span=w-left-22, step=Math.max(1,Math.ceil(Math.max(...selected.map(r=>r.views))/4));
    const x=i=>left+span*(period===1?.5:i/(period-1)), y=v=>176-v*40/step;
    const image=svg('svg',{viewBox:'0 0 '+w+' 210',role:'group',tabindex:0,'aria-label':'Käynnit päivittäin. Selaa nuolinäppäimillä.'},chart);
    for(let i=0;i<=4;i++){
      const level=y(i*step);
      svg('line',{x1:left,x2:w-22,y1:level,y2:level,stroke:'#e8e1e3'},image);
      svg('text',{x:left-6,y:level+4,'text-anchor':'end'},image).textContent=i*step;
    }
    const date=i=>days[i].slice(5).split('-').reverse().join('.')+'.';
    const ticks=Math.min(period-1,Math.max(1,Math.floor(span/65)));
    for(let j=0;j<=ticks;j++){
      const i=ticks?Math.round(j*(period-1)/ticks):0;
      svg('text',{x:x(i),y:200,'text-anchor':'middle'},image).textContent=date(i);
    }
    const red='#b41531';
    let line='';
    values.forEach((v,i)=>{
      if(v==null)return;
      line+=(values[i-1]==null?'M':'L')+x(i)+' '+y(v)+' ';
      svg('circle',{cx:x(i),cy:y(v),r:period>30?1.8:3.3,fill:red},image);
    });
    svg('path',{d:line,stroke:red,'stroke-width':2.4,fill:'none'},image);
    const marker=svg('circle',{r:5,stroke:red,'stroke-width':3,fill:'white'},image);
    let pos;
    function show(i){
      pos=Math.min(period-1,Math.max(0,i));
      const v=values[pos];
      output.textContent=date(pos)+' · '+(v==null?'Ei tietoa':format.format(v)+' käyntiä');
      marker.setAttribute('cx',x(pos));
      marker.setAttribute('cy',v==null?-50:y(v));
    }
    image.onpointerdown=image.onpointermove=e=>show(Math.round((e.clientX-image.getBoundingClientRect().left-left)/span*(period-1)));
    image.onkeydown=e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){ e.preventDefault(); show(pos+(e.key==='ArrowRight'?1:-1)); }
    };
    show(values.findLastIndex(v=>v!=null));
  }
  for(const n of [1,7,30,90]){
    const button=element('button',n===1?'Tänään':n+' päivää');
    button.type='button';
    button.setAttribute('aria-pressed',n===period);
    button.onclick=()=>{
      period=n;
      for(const b of $('mx-range').children)b.setAttribute('aria-pressed',b===button);
      plot();
    };
    $('mx-range').append(button);
  }
  new ResizeObserver(()=>{if(chart.clientWidth)plot();}).observe(chart);
  function render(data){
    today=dayKey(new Date());
    rows=data.filter(r=>r&&/^\d{4}-\d{2}-\d{2}$/.test(r.day)&&r.day<=today&&Number.isSafeInteger(r.views)&&r.views>=0);
    for(const [id,prefix] of [['mx-day',today],['mx-month',today.slice(0,7)]]){
      const subset=rows.filter(r=>r.view==='home'&&r.day.startsWith(prefix));
      $(id).textContent=subset.length?format.format(subset.reduce((s,r)=>s+r.views,0)):'–';
    }
    $('analytics-admin-status').textContent=rows.length?'Päivittäiset näkymäavaukset':'Tietoja ei saatavilla';
    $('analytics-admin-rows').replaceChildren(...rows.map(r=>element('li',[r.day,r.view,r.views].join(' · '))));
    plot();
  }
  const button=$('mx-refresh');
  button.onclick=()=>refresh?.();
  window.painiMetrics={
    clear(){
      generation++;
      root.hidden=true;
      refresh=null;
      render([]);
      chart.replaceChildren();
      output.textContent='';
      $('mx-devices').replaceChildren();
      usage([]);
    },
    start(fetchStats,fetchUsage){
      const current=++generation;
      root.hidden=false;
      render([]);
      fetchStats().then(data=>{if(current===generation&&Array.isArray(data))render(data);})
        .catch(()=>{if(current===generation)output.textContent='Tilastojen haku epäonnistui.';});
      refresh=async()=>{
        button.disabled=true;
        $('mx-time').textContent='Päivitetään…';
        const data=await fetchUsage().catch(()=>null);
        if(current!==generation)return;
        usage(Array.isArray(data)?data:[]);
        if(!Array.isArray(data))$('mx-time').textContent='Kiintiöiden haku epäonnistui.';
        button.disabled=false;
      };
      refresh();
    }
  };
})();
