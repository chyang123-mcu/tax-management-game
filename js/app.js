(function(){
'use strict';
const key='tax-management-game-v1'; const $=id=>document.getElementById(id);
const fmt=n=>'NT$'+Number(n).toLocaleString('zh-TW');
const labels=['獲利觀念','租稅規劃','法令遵循','風險控制','企業責任'];
let state={rows:[],phase:'start'}, selected=null,storageOK=true;
try{let v=JSON.parse(localStorage.getItem(key));if(v&&Array.isArray(v.rows)&&v.rows.length<=Cases.length&&v.rows.every((r,i)=>r.id===i+1&&Number.isInteger(r.choiceIndex)&&Cases[i].options[r.choiceIndex]&&[r.tax,r.vat,r.profit,r.netCash,r.score].every(Number.isFinite)&&Array.isArray(r.ratings)&&r.ratings.length===5&&r.ratings.every(Number.isFinite)&&r.event&&typeof r.event.label==='string'))state={rows:v.rows,phase:['start','question','result','finish'].includes(v.phase)?v.phase:'question'};}catch(e){storageOK=false;}
if(state.phase==='result'&&!state.rows.length)state.phase='question';
if(state.rows.length===8&&state.phase!=='result')state.phase='finish';
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch(e){storageOK=false;}}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
function btn(text,onClick,cls='primary'){const b=node('button',cls,text);b.type='button';b.addEventListener('click',onClick);return b;}
function add(parent,tag,cls,text){const n=node(tag,cls,text);parent.append(n);return n;}
function hero(stage,eyebrow,title,desc){const h=add(stage,'div','hero');add(h,'div','eyebrow',eyebrow);add(h,'h1','',title);add(h,'p','',desc);const bar=add(h,'div','progress');Cases.forEach((_,i)=>add(bar,'span',i<state.rows.length?'active':''));return h;}
function scoreLines(panel,dims){const wrap=add(panel,'div','score-lines');dims.forEach((v,i)=>{const row=add(wrap,'div','score-line');add(row,'span','',labels[i]);const track=add(row,'div','track');const bar=add(track,'div');bar.style.width=Engine.clamp(v)+'%';add(row,'b','',String(v));});}
function table(panel,data){const t=add(panel,'table','result-table');const body=add(t,'tbody');data.forEach(([k,v])=>{const r=add(body,'tr');add(r,'td','',k);add(r,'td','',v);});return t;}
function render(){
 const m=Engine.metrics(state.rows);$('cash').textContent=fmt(m.cash);$('profit').textContent=fmt(m.profit);$('score').textContent=m.score+' / 100';$('compliance').textContent=m.compliance+' / 100';$('risk').textContent=m.risk+' / 100';$('cash-bar').style.width=Engine.clamp(m.cash/15000000*100)+'%';$('fraction').textContent=state.rows.length+' / 8';$('export').disabled=!state.rows.length;
 const nav=$('levels');nav.replaceChildren();Cases.forEach((c,i)=>{const done=i<state.rows.length;const current=i===state.rows.length&&state.phase!=='finish';const item=add(nav,'div','level '+(done?'done':current?'current':''));add(item,'span','',done?'✓':String(i+1).padStart(2,'0'));add(item,'span','',c.title);if(current)item.setAttribute('aria-current','step');});
 const stage=$('stage');stage.replaceChildren();
 if(state.phase==='start'){
 hero(stage,'董事會任務 · 8 個案例','掌握企業稅務決策','在合規前提下提升稅後價值。你的每次決策都會影響獲利、現金、風險與管理績效。');
 let p=add(stage,'section','panel');add(p,'h2','','你的任務');add(p,'p','','你是企業財務長，初始資金 1,000 萬元。完成八個獨立案例，每關選擇一項方案，提交後檢視稅額、現金變動、計分與解析。');add(p,'p','muted','不需要登入。已提交的決策無法重選，進度儲存於此瀏覽器。每關的事件可能不同，但不影響學習分數。');p.append(btn('開始經營',()=>{state.phase='question';save();render();}));
 }else if(state.phase==='question'){
 const c=Cases[state.rows.length];hero(stage,'關卡 '+c.id+' / 8 · '+c.title,c.headline,'決策前請仔細閱讀本案假設。');
 const p=add(stage,'section','panel');add(p,'h2','','情境與資料');add(p,'p','',c.intro);const facts=add(p,'div','facts');c.facts.forEach(([k,v])=>{const f=add(facts,'div','fact');add(f,'small','',k);add(f,'b','',v);});add(p,'h3','',c.question);
 const choices=add(p,'div','choices');const buttons=[];const submit=btn('確認決策',()=>{if(selected===null)return;const o=c.options[selected];const result=Engine.settle(o);state.rows.push({...result,id:c.id,title:c.title,choice:o.label,choiceIndex:selected});state.phase='result';selected=null;save();render();});submit.disabled=selected===null;
 c.options.forEach((o,i)=>{const b=btn('',()=>{selected=i;buttons.forEach((x,j)=>{x.classList.toggle('selected',j===i);x.setAttribute('aria-pressed',String(j===i));});submit.disabled=false;},'choice');add(b,'span','letter',String.fromCharCode(65+i));add(b,'span','',o.label);b.setAttribute('aria-pressed','false');choices.append(b);buttons.push(b);});
 const a=add(p,'div','actions');add(a,'span','muted','提交後可閱讀完整解析');a.append(submit);
 }else if(state.phase==='result'){
 const r=state.rows.at(-1),c=Cases[r.id-1],o=c.options[r.choiceIndex];hero(stage,'關卡 '+r.id+' 完成 · '+c.title,'決策結算','本關已記錄至你的學習歷程。');
 const p=add(stage,'section','panel');add(p,'span','tag'+(r.score<70?' warn':''),r.score>=90?'優秀決策':r.score>=70?'具改善空間':'建議檢討');add(p,'div','great',r.score+' 分');add(p,'h3','','你選擇：'+o.label);add(p,'p','feedback',o.explain);add(p,'p','muted',c.source);table(p,[['本案營所稅（未涵蓋者為0）',fmt(r.tax)],['本案應納／實際繳付營業稅',fmt(r.vat)],['稅後損益（含遊戲事件）',fmt(r.profit)],['現金增減（含遊戲事件）',fmt(r.netCash)]]);
 const ev=add(p,'div','event');add(ev,'strong','',r.event.label);add(ev,'p','',r.event.text);scoreLines(p,r.ratings);
 const review=add(p,'details','reference');add(review,'summary','','所有選項解析');c.options.forEach((choice,i)=>{add(review,'h3','',String.fromCharCode(65+i)+'. '+choice.label);add(review,'p','',choice.explain);});
 const a=add(p,'div','actions');add(a,'span','muted','累積 '+state.rows.length+' / 8 關');a.append(btn(state.rows.length===8?'查看總成績':'進入下一關',()=>{state.phase=state.rows.length===8?'finish':'question';save();render();}));
 }else{
 hero(stage,'董事會績效報告 · 全部完成','你的稅務管理成果','以租稅規劃、風險管理與企業價值的多目標結果，評估這次 CFO 任務。');
 const p=add(stage,'section','panel');add(p,'div','great',m.score+' / 100');add(p,'h2','',m.score>=90?'卓越稅務管理者':m.score>=75?'穩健財務長':'持續精進的財務長');scoreLines(p,m.dims);table(p,[['累積模擬現金',fmt(m.cash)],['累積稅後損益',fmt(m.profit)],['各案例營所稅合計',fmt(m.tax)],['各案例營業稅繳付合計',fmt(m.vat)]]);
 const review=add(p,'div','review');const t=add(review,'table','result-table');const hr=add(add(t,'thead'),'tr');['關卡','決策','分數'].forEach(x=>add(hr,'th','',x));const tb=add(t,'tbody');state.rows.forEach(r=>{const tr=add(tb,'tr');add(tr,'td','',r.title);add(tr,'td','',r.choice);add(tr,'td','',r.score+' 分');});const a=add(p,'div','actions');add(a,'span','muted','可下載 CSV 供課堂討論或自我評量');a.append(btn('下載學習成果 CSV',download));
 }
 if(!storageOK)add(stage,'p','event','瀏覽器不允許儲存進度。仍可遊玩，但請在關閉前下載CSV。');
}
function download(){if(!state.rows.length)return;const blob=new Blob([Engine.csv(state.rows)],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='tax-management-results.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('export').addEventListener('click',download);$('reset').addEventListener('click',()=>{if(!confirm('確定清除目前進度及成績？建議先匯出 CSV。'))return;state={rows:[],phase:'start'};selected=null;save();render();});render();
})();
