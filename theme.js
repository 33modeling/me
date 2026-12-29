(() => {
  const root = document.documentElement;
  const key = 'minsookim.theme';
  try {
    if (localStorage.getItem(key) === 'light') root.dataset.theme = 'light';
  } catch {}
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme-toggle');
    if (!button) return;
    function render() {
      const dark = root.dataset.theme === 'dark';
      button.setAttribute('aria-pressed', String(dark));
      const ko = root.lang === 'ko';
      button.title = dark ? (ko ? '라이트 모드로 전환' : 'Switch to light mode')
        : (ko ? '다크 모드로 전환' : 'Switch to dark mode');
      const outline = dark
        ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
        : '<path d="M20 14a9 9 0 0 1-10-11A9 9 0 1 0 20 14Z"/>';
      button.innerHTML = '<svg width="21" height="21" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">' + outline + '</svg>';
    }
    render();
    button.hidden = false;
    button.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      render();
      try { localStorage.setItem(key, root.dataset.theme); } catch {}
    });
/* studio-colors:start · node scripts/standalone-theme.mjs */
(()=>{
const fonts={
 korean:'"Pretendard Variable","Pretendard","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif',
 book:'"Noto Serif KR","NanumMyeongjo","Batang","AppleMyungjo",Georgia,serif',
 soft:'"Gowun Dodum","NanumSquareRound","Apple SD Gothic Neo",ui-rounded,system-ui,sans-serif',
 system:'system-ui,-apple-system,"Malgun Gothic",sans-serif',
 mono:'"D2Coding","SFMono-Regular",Consolas,"Malgun Gothic",monospace'
};
const rootKey='baechoom.visual.1.';
const cleanPath=raw=>{
 const path=String(raw||'/').split(/[?#]/)[0].replace(/^\/(play|games)\/([a-z0-9_-]+)$/i,'/$2/').replace(/^\/(games|play)\//,'/').replace(/index\.html$/,'');
 return /^\/(?:[a-z0-9_.-]+\/)*$/i.test(path)&&!path.includes('..')?path:'/'
};
function check(raw){
 if(!raw||typeof raw.name!=='string'||raw.name.trim().length<1||raw.name.length>30||typeof raw.font!=='string'||!Object.hasOwn(fonts,raw.font))return null;
 const t={name:raw.name.trim(),font:raw.font};
 for(const k of ['bg','paper','ink','accent']){
  if(typeof raw[k]!=='string'||!/^#[a-f0-9]{6}$/i.test(raw[k]))return null;
  t[k]=raw[k];
 }
 for(const [key,low,high] of [['size',90,130],['space',8,28],['radius',0,28],['art',0,6]]){
  if(!Number.isInteger(raw[key])||raw[key]<low||raw[key]>high)return null;
  t[key]=raw[key];
 }
 t.motion=raw.motion!==false;t.graphics=raw.graphics!==false;return t
}
function read(key,fallback=null){
 try{return JSON.parse(localStorage.getItem(rootKey+key))??fallback}catch{return fallback}
}
function preference(path){
 const single=read('path.'+cleanPath(path));
 const global=read('all');
 if(single==='auto')return null;
 return single==='original'||(!single&&global==='original')?'original':check(single)||check(global)
}
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
function light(hex){
 const [r,g,b]=rgb(hex).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
 return .2126*r+.7152*g+.0722*b;
}
function contrast(a,b){
 const x=light(a),y=light(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
function mix(a,b,q){
 const x=rgb(a),y=rgb(b);
 return '#'+x.map((v,i)=>Math.round(v*(1-q)+y[i]*q).toString(16).padStart(2,'0')).join('')
}
const accessible=t=>!!check(t)&&Math.min(contrast(t.ink,t.paper),contrast(t.ink,t.bg),contrast(t.accent,t.paper),contrast(t.accent,t.bg))>=4.5;
const onColor=bg=>contrast(bg,'#ffffff')>contrast(bg,'#000000')?'#fff':'#000';

function bindTheme(path,css,automatic,native){
  const style=document.createElement('style');
  style.media='screen';
  style.id='studio-colors';
  document.head.append(style);
  function apply(){
    let requested;
    try{requested=preference(path)}catch{requested=null}
    let t=requested==='original'?null:accessible(requested)?requested:automatic;
    if(!t&&!style.textContent)return;
    if(native){
      let mode;
      try{mode=localStorage.getItem(native.key)}catch{}
      const light=t&&onColor(t.bg)==='#000';
      const bright=mode==='light'||(mode!=='dark'&&!!light);
      native.set(bright);
      // Keep an explicit brightness preference while carrying the chosen accent across.
      if(t&&bright!==light){
        const bg=bright?'#f5f6fa':'#101319',paper=bright?'#ffffff':'#1b202b',ink=bright?'#182032':'#f5f7fc';
        let accent=t.accent;
        for(let i=1;i<=10&&Math.min(contrast(accent,bg),contrast(accent,paper))<4.5;i++){
          accent=mix(t.accent,ink,i/10);
        }
        t={...t,bg,paper,ink,accent};
      }
    }
    if(!t){style.textContent='';return}
    const {ink,paper,bg,accent}=t;
    let muted=mix(ink,paper,.2);
    if(Math.min(contrast(muted,paper),contrast(muted,bg))<4.5)muted=ink;
    style.textContent=css({...t,muted,face:fonts[t.font],edge:mix(ink,paper,.78),
      tint:mix(paper,accent,.09),buttonInk:onColor(accent),mode:onColor(bg)==='#000'?'light':'dark'});
  }
  if(native)native.button.addEventListener('click',()=>{if(style.textContent)apply()});
  window.addEventListener('storage',e=>{
    if(e.key===null||e.key===rootKey+'all'||e.key===rootKey+'path.'+path||e.key===native?.key)apply();
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)apply()});
  apply();
}
bindTheme('/minsookim/',({bg,paper,ink,accent,buttonInk,muted,edge,face,radius,tint,mode})=>`
      html:root[data-theme]{--color-paper:${bg};--color-surface:${paper};--color-ink:${ink};--color-muted:${muted};
        --color-rule:${edge};--color-rule-strong:${muted};--color-accent:${accent};--color-focus:${accent};
        --color-selection:${tint};--color-soft:${tint};--primary:${accent};--primary-ink:${buttonInk};
        --sky:${accent};--veil:${bg}ef;--media-radius:${radius}px;--font-body:${face};color-scheme:${mode}}
    `,null,{key,button,set:light=>{root.dataset.theme=light?'light':'dark';render()}});
})();
/* studio-colors:end */
  });
})();
