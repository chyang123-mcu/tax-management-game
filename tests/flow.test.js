const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
class Element {
 constructor(tag){this.tag=tag;this.children=[];this.style={};this.attrs={};this.handlers={};this.className='';this.textContent='';this.disabled=false;this.classList={toggle:(c,on)=>{let a=this.className.split(' ').filter(x=>x!==c);if(on)a.push(c);this.className=a.join(' ');}};}
 append(...x){this.children.push(...x);} replaceChildren(){this.children=[];} setAttribute(k,v){this.attrs[k]=v;} addEventListener(t,fn){this.handlers[t]=fn;} click(){if(!this.disabled)this.handlers.click?.();} remove(){}
}
const find=(el,p)=>p(el)?el:el.children.map(x=>find(x,p)).find(Boolean);
const all=(el,p)=>[...(p(el)?[el]:[]),...el.children.flatMap(x=>all(x,p))];
test('DOM 模擬：八關、成績、保存、匯出、重置',()=>{
 const saved=new Map();let files=[];
 const boot=()=>{
  const ids=Object.fromEntries(['cash','profit','score','compliance','risk','cash-bar','fraction','export','levels','stage','reset'].map(id=>[id,new Element('div')]));
  const document={getElementById:id=>ids[id],createElement:tag=>new Element(tag),body:new Element('body')};
  const ctx=vm.createContext({document,localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},confirm:()=>true,Blob,URL:{createObjectURL:x=>{files.push(x);return 'blob:test';},revokeObjectURL:()=>{}},setTimeout:fn=>fn()});
  for(const f of ['engine','cases','app'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8'),ctx);
  const press=txt=>{const b=find(ids.stage,e=>e.tag==='button'&&e.textContent===txt);assert.ok(b,txt);b.click();};
  return {ids,press};
 };
 let app=boot();app.press('開始經營');
 for(let i=0;i<8;i++){const choices=all(app.ids.stage,e=>e.className==='choice');assert.equal(choices.length,3);choices[i%3].click();app.press('確認決策');assert.equal(app.ids.fraction.textContent,(i+1)+' / 8');if(i===0)app=boot();app.press(i===7?'查看總成績':'進入下一關');}
 assert.ok(find(app.ids.stage,e=>e.textContent==='你的稅務管理成果'));app=boot();assert.ok(find(app.ids.stage,e=>e.textContent==='你的稅務管理成果'));app.ids.export.click();assert.equal(files.length,1);app.ids.reset.click();assert.ok(find(app.ids.stage,e=>e.textContent==='開始經營'));assert.equal(app.ids.fraction.textContent,'0 / 8');
});
