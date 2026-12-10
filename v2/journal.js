const key='lq-v2-local-journal-v1';
const $=id=>document.getElementById(id);
let data={moments:[],completed:''};
try { const saved=JSON.parse(localStorage.getItem(key)||'null'); if(saved&&Array.isArray(saved.moments))data=saved; } catch {}
const today=()=>new Date().toLocaleDateString('en-CA');
const challenges=['Cook a meal together','Share a slow dance','Watch a movie together','Write a sweet memory','Enjoy coffee together','Spend time with your cat','Plan a romantic date'];
function persist(){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{alert('Browser storage is unavailable.');return false}}
function render(){const list=$('moments');list.replaceChildren();for(const m of data.moments){const p=document.createElement('p');p.style.color='#53372d';p.textContent=m.kind+' · '+m.date+' — '+m.text;const b=document.createElement('button');b.textContent='Remove';b.onclick=()=>{data.moments=data.moments.filter(x=>x.id!==m.id);persist();render()};p.append(' ',b);list.append(p)}$('daily-challenge').textContent=challenges[new Date().getDay()];$('challenge-done').disabled=data.completed===today();$('challenge-done').textContent=data.completed===today()?'Completed today':'Mark complete'}
$('journal-open').onclick=()=>{render();$('journal').showModal()};
$('moment-save').onclick=()=>{const value=$('moment-text').value.trim();if(!value)return;data.moments.unshift({id:crypto.randomUUID(),kind:$('moment-kind').value,date:today(),text:value});if(persist())$('moment-text').value='';render()};
$('challenge-done').onclick=()=>{data.completed=today();persist();render()};