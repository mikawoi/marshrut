const $=id=>document.getElementById(id);
const ctx=$('world').getContext('2d');
ctx.scale(2,2);
function drawMap(){
 ctx.clearRect(0,0,860,360);
 for(const [code,path] of geography){
  const area=new Path2D(path);
  const x=catalog.find(c=>c.code===code);
  ctx.fillStyle=x?(x.code===current().code?'#206d5d':'#81b499'):'#fbfbf2';
  ctx.strokeStyle='#c9d7d1';ctx.lineWidth=.6;ctx.fill(area);ctx.stroke(area);
 }
}
let state={};
try{state=JSON.parse(localStorage.getItem('routeStudy2'))||{}}catch{}
state.plans??={};
let active=state.active||'jp', filter='Все';
const current=()=>catalog.find(x=>x.id===active);
const save=()=>{try{localStorage.setItem('routeStudy2',JSON.stringify(state))}catch{$('bio').textContent='Браузер заблокировал сохранение.'}};
const sources=x=>x.links.map(([label,url])=>`<a href="${url}" target="_blank" rel="noopener">${label}</a>`).join(' · ');
let onlySaved=false;
state.favs??=[];
const photo=x=>'./assets/'+x.code+'.jpg';
const began=Date.now();
const countries=new Map(catalog.map(x=>[x.code,x.country]));
for(const [k,v] of countries)$('country').add(new Option(v,k));
$('counts').textContent=catalog.length+' программа · '+countries.size+' стран.';
document.querySelectorAll('.pin').forEach(b=>b.remove());
for(const [k,a,b] of [['ITA',16,49],['AUT',25,30],['DEU',11,17],['CHN',65,51],['KOR',77,32],['JPN',88,57],['SGP',69,86]]){
 const btn=document.createElement('button');btn.className='pin';btn.dataset.id=catalog.find(c=>c.code===k).id;btn.style.left=a+'%';btn.style.top=b+'%';btn.textContent=countries.get(k);$('world').after(btn)
}
function expand(text){return text.toLowerCase().replace(/data science|статистик|data analysis|аналитик/g,'$& анализ данных математик').replace(/machine learning|искусственн\S* интеллект/g,'$& машинное обучение').replace(/sociolog|социальн/g,'$& социолог обществ').replace(/ethics/g,'этик').replace(/computer science|кодинг/g,'информатик программир').replace(/economics/g,'экономик').replace(/biology/g,'биолог').replace(/physics/g,'физик')}
function fav(x){return '<button data-fav="'+x.id+'">'+(state.favs.includes(x.id)?'Убрать из планов':'Сохранить в планы')+'</button>'}
function toggleFav(id){
 if(state.favs.includes(id))state.favs=state.favs.filter(v=>v!==id);else state.favs.push(id);
 save();render();if(!$('detail').hidden)document.querySelector('.crumb [data-fav]').outerHTML=fav(current())
}
function keep(){if(!state.favs.includes(active))toggleFav(active)}
function clearFilters(){onlySaved=false;$('country').value=$('search').value='';filter='Все'}
function back(top=true){$('detail').hidden=true;$('browse').hidden=false;history.replaceState({},'',location.href.split('#')[0]);render();if(top)(onlySaved&&state.favs.length?$('compare'):$('filters')).scrollIntoView();else if(!onlySaved)window.scrollTo(0,0)}
function route(){const v=catalog.find(c=>'#program-'+c.id===location.hash);if(v){active=v.id;showDetail(false)}else back(false)}
window.onpopstate=route;
$('home').onclick=()=>{clearFilters();back(false);window.scrollTo(0,0)};
$('saved').onclick=()=>{clearFilters();onlySaved=true;back()};
$('reset').onclick=()=>{clearFilters();render()};
$('country').onchange=()=>{let x=catalog.filter(c=>c.code===$('country').value).sort((a,b)=>check(b).score-check(a).score)[0];if(x)active=x.id;render()};
$('search').oninput=render;
function letter(x){let p=state.profile||{};return 'Здравствуйте! Я рассматриваю программу '+x.name+'. Подскажите, пожалуйста, могу ли я участвовать через '+(p.university||'свой вуз')+'? '+(p.courses?'В моём плане есть следующие предметы — '+p.courses.slice(0,320)+'. Можно ли заранее согласовать их перезачёт и какие описания курсов для этого нужны? ':'Какие документы нужны для согласования поездки? ')+'До какой даты нужно пройти внутренний отбор? Спасибо!'}
function download(name,content,type='text/plain'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function calendar(x,s){
 if(!s.date){$('dateMsg').textContent='Сначала выбери контрольную дату.';return}
 $('dateMsg').textContent='Импортируй скачанный файл в календарь.';keep();
 download('Маршрут.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Marshrut//Study//RU','BEGIN:VEVENT','UID:'+x.id+'-'+s.date+'@marshrut.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;VALUE=DATE:'+s.date.replaceAll('-',''),'SUMMARY:Проверить заявку — '+x.name.replace(/[,;]/g,' '),'URL:'+x.links[0][1],'END:VEVENT','END:VCALENDAR',''].join('\r\n'),'text/calendar')
}
$('send').onclick=()=>download('Отзыв.txt',[$('result').value,$('feedback').value,'Секунд с открытия страницы — '+Math.round((Date.now()-began)/1000),'В планах — '+state.favs.length,'Отмечено шагов — '+Object.values(state.plans).reduce((a,b)=>a+b.done.length,0)].join('\n'));

function check(x){
 const p=state.profile||{};
 const text=expand([p.interests,p.experience,p.courses].join(" "));
 const found=x.tags.filter(t=>text.includes(t.toLowerCase()));
 const warnings=[];
 if(x.id==='kyamgen')warnings.push('Проверь регион вуза');
 if(['kyamgen','utrip','hkustvis'].includes(x.id)&&p.year==='Магистратура')warnings.push('Только бакалавриат');
 if(['ntusem','sjtu'].includes(x.id))warnings.push('Нужна номинация');
 if(x.archive)warnings.push('Прошлый набор');
 if(x.due&&new Date().toISOString().slice(0,10)>x.due)warnings.push('Срок прошёл');
 if(x.min>Number(p.months))warnings.push('Нужно больше времени');
 if(x.id==='jp'&&p.year==='Начало бакалавриата')warnings.push('Проверь курс к началу');
 const topic=found.length?'Есть совпадение по теме':'Проверь содержание';
 return {warnings,topic,score:Math.min(3,found.length)-warnings.length*10};
}
function explain(x){
 const p=state.profile||{};
 const courses=(p.courses||'').split(/[\n,;]+/).filter(c=>x.tags.some(t=>expand(c).includes(t.toLowerCase())));
 const reasons=[x.requirements];const found=x.tags.filter(t=>expand([p.interests,p.experience].join(' ')).includes(t.toLowerCase()));if(found.length)reasons.push('Совпадений с интересами и навыками — '+found.length+'.');
 if(courses.length)reasons.push('Связанные темы в твоём плане — '+courses.slice(0,6).map(v=>v.trim().slice(0,85)).join(', ')+'. Перезачёт нужно согласовать с вузом.');
 if(p.level&&p.level!=='Пока не знаю')reasons.push('Твой английский — '+p.level+'. Уточни допустимое подтверждение у организатора.');
 return reasons.join(' ');
}
function compare(){
 const items=catalog.filter(x=>state.favs.includes(x.id));
 $('compare').hidden=!onlySaved||items.length===0;
 if($('compare').hidden)return;
 $('compare').innerHTML='<h2>Сравнение планов</h2><div class="matrix">'+items.map(x=>{
 const s=state.plans[x.id]||{done:[],costs:{}};
 return '<div class="box"><small>'+x.country+'</small><h3>'+x.name+'</h3><div class="tag '+(check(x).warnings.length?'warn':'')+'">'+(check(x).warnings.join(' · ')||x.type)+'</div><p><strong>'+x.duration+'</strong><br>'+x.price+'</p><p>'+x.timing+'</p><p>Шагов выполнено — '+s.done.length+' из '+x.steps.length+'</p><button data-open="'+x.id+'">Продолжить</button></div>'
 }).join('')+'</div>';
}

function render(){compare();
 const x=current();drawMap();
 $('summary').style.backgroundImage='linear-gradient(0deg,#082921fa 0%,#082921bc 57%,#0829214a),url("'+photo(x)+'")';
 $('saved').textContent='Мои планы · '+state.favs.length;
 document.querySelectorAll('.pin').forEach(b=>b.setAttribute('aria-pressed',String(catalog.find(c=>c.id===b.dataset.id).code===x.code)));
 $('summary').innerHTML=`<small>${x.country} · ${x.place} · ${x.type}</small><h2>${x.name}</h2><p>${x.about}</p><p><strong>${x.price}</strong><br>${x.duration}</p><button class="accent" data-open="${active}">Посмотреть условия</button>`;
 $('filters').innerHTML=['Все',...new Set(catalog.map(v=>v.type))].map(t=>`<button data-filter="${t}" aria-pressed="${filter===t}">${t}</button>`).join('');
 const p=state.profile;
 $('bio').textContent=p?[p.university,p.year,p.interests,p.level].filter(Boolean).join(' · ')+' · Порядок учитывает темы и длительность. Допуск проверяет организатор.':'Заполни профиль, чтобы увидеть тематические совпадения и ограничения по времени.';
 $('list').innerHTML=catalog.filter(c=>(!onlySaved||state.favs.includes(c.id))&&(!$('country').value||$('country').value===c.code)&&[c.name,c.country,c.place,c.about,...c.tags].join(' ').toLowerCase().includes($('search').value.toLowerCase().trim())&&(filter==='Все'||filter===c.type)).sort((a,b)=>check(b).score-check(a).score).map(c=>{
 const test=check(c);
 return `<article class="${c.id===active?'active':''}"><img alt="" loading="lazy" src="${photo(c)}"><small>${c.country} · ${c.duration}</small><h3>${c.name}</h3><p>${c.price}</p><p class="tag ${test.warnings.length?'warn':''}">${test.warnings.join(' · ')||(p?test.topic:c.type)}</p><button data-open="${c.id}">Условия и план</button>${fav(c)}</article>`;
 }).join('')||'<p>Здесь пока пусто. Сбрось фильтры или добавь программу из каталога.</p>';
 if(onlySaved)$('bio').textContent='Твои сохранённые программы. Открой карточку, чтобы продолжить подготовку.';
}
function plan(){return state.plans[active]??={done:[],costs:{},messages:[]}}
const intents={
 money:['сколько стоит','жильё и билеты','что с жильём','сколько заплачу','есть ли стипендия','сколько стоит поездка стоимость бюджет цена расходы','платить деньги сумма оплата жилье сколько денег нужно','стипендия грант финансирование зарплата платно бесплатно перелет взнос за заявку сколько дают'],
 dates:['когда дедлайн','до какого числа','сколько длится','когда подаваться','когда дедлайн сроки дата заявки крайний срок','когда подавать документы успеваю податься когда начало сколько длится программа'],
 docs:['какие документы','что нужно собрать','нужна ли рекомендация','что приложить к заявке','какие документы нужны для подачи что собрать','рекомендация письмо мотивационное резюме справки документы что приложить'],
 fit:['какой нужен английский','подхожу ли я','учебный план и курсы','кто может участвовать','подхожу ли я кому можно участвовать требования условия английский язык B2 английского','какие предметы учебный план перезачет дисциплины зачтут ли курсы опыт достижения мой профиль'],
 start:['с чего начать','первый шаг','куда обратиться','с чего начать первый шаг что делать дальше как подать заявку куда написать кому писать координатор']
};
function grams(text){
 const features=new Set();
 for(const w of text.toLowerCase().replaceAll('ё','е').match(/[а-яa-z0-9]+/g)||[]){
  if(w.length<3)continue;
  for(let i=0;i<w.length-2;i++)features.add(w.slice(i,i+3));
 }
 return features;
}
// Multiclass logistic regression on normalized character trigrams.
// Fit locally from the labelled questions. No user text leaves this page.
const classify=(()=>{
 const labels=Object.keys(intents),weights=labels.map(()=>new Map());
 const train=Object.entries(intents).flatMap(([label,rows])=>rows.map(s=>({y:labels.indexOf(label),f:[...grams(s)]})));
 function scores(f){return weights.map(w=>f.reduce((a,t)=>a+(w.get(t)||0),0)/Math.sqrt(f.length||1))}
 for(let epoch=0;epoch<75;epoch++)for(const {y,f} of train){
 const vals=scores(f).map(v=>Math.exp(v)),total=vals.reduce((a,b)=>a+b,0);
 weights.forEach((w,k)=>{const d=.6*((y===k?1:0)-vals[k]/total)/Math.sqrt(f.length);
 for(const t of f)w.set(t,(w.get(t)||0)+d)})
 }
 return q=>{
 const f=[...grams(q)],s=scores(f),best=Math.max(...s),i=s.indexOf(best);
 if(best<.52||f.filter(t=>weights[i].has(t)).length<2)return '';
 return labels[i]
 }
})();
function answer(q,x){
 if(/(письмо координатору|написать в вуз)/i.test(q))return letter(x);
 if(/(мой бюджет|лимит|уложусь)/i.test(q))return $('budget').querySelector('output').textContent;
 if(/(осталось|следующий шаг)/i.test(q))return x.steps.find((_,i)=>!plan().done.includes(i))||'Все задачи отмечены. Проверь статус заявки у организатора.';
 if(/(виз[ауые]|паспорт|гражданств|санкци|консульств)/i.test(q))return 'В карточке нет достоверных данных об этом. Уточни условия у организатора и в консульстве.';

 const label=classify(q);
 if(!label)return 'Для этого вопроса в карточке мало данных. Открой источник или напиши организатору. Могу подсказать сроки, бюджет, документы или первый шаг.';
 return {money:x.price+'. '+x.cost,dates:x.duration+'. '+x.timing,docs:x.docs,fit:explain(x),start:(x.steps.find((_,i)=>!plan().done.includes(i))||'Задачи выполнены')+'. '+x.timing}[label];
}
function showChat(){
 $('chat').replaceChildren();
 for(const [q,a] of plan().messages){
  for(const [value,style] of [[q,'ask'],[a,'reply']]){
   const line=document.createElement('p');line.className=style;line.textContent=value;$('chat').append(line)
  }
 }
 $('chat').scrollTop=$('chat').scrollHeight;
}
function ask(q){
 if(!q.trim())return;
 plan().messages.push([q,answer(q,current())]);
 plan().messages=plan().messages.slice(-8);save();showChat();$('question').value='';
}
function showDetail(scroll){
 const x=current(),s=plan(),result=check(x);
 $('detail').hidden=false;$('browse').hidden=true;
 $('detail').innerHTML=`<nav class="crumb"><button onclick="back()">К подборке</button>${fav(x)}</nav><div class="box"><small>${x.country} · ${x.type}</small><h2>${x.name}</h2>
 ${result.warnings.length?`<p class="tag warn">${result.warnings.join(' · ')}</p>`:''}
 <div class="cols"><div><p>${x.about} · ${x.duration}</p><h3>Как это связано с профилем</h3><p id="fit"></p><h3>Сроки и документы</h3><p>${x.timing}</p><p>${x.docs}</p><p>${sources(x)}</p></div>
 <div><h3>Финансирование</h3><p>${x.cost}</p><form id="budget"><div class="cols"></div><output></output></form></div></div></div>
 <div class="cols" style="margin-top:16px"><div class="box"><h2>Мой план</h2>${x.steps.map((step,i)=>`<label><input type="checkbox" data-step="${i}" ${s.done.includes(i)?'checked':''}>${step}</label>`).join('')}
 <label>Моя контрольная дата<input type="date" id="due"></label><button class="primary" id="export">Скачать план</button> <button id="ics">В календарь</button><p class="sub" id="dateMsg"></p><p class="sub">Отметь задачу или укажи дату, чтобы сохранить программу в «Мои планы».</p></div>
 <div class="box"><h2>Спросить о программе</h2><p class="sub">Модель определяет тему вопроса. Ответы взяты из карточки, профиля и списка задач. Данные остаются в браузере.</p>
 <nav>${['С чего начать?','Сколько стоит?','Какие документы?','Когда дедлайн?','Что осталось?','Письмо координатору'].map(q=>`<button data-ask="${q}">${q}</button>`).join('')}</nav><div id="chat" aria-live="polite"></div><form id="qa"><input required maxlength="350" id="question" aria-label="Вопрос" placeholder="Например, что с жильём?"><button class="primary">Спросить</button></form></div></div>`;
 $('fit').textContent=explain(x);$('due').value=s.date||'';
 $('due').oninput=e=>{s.date=e.target.value;save();keep()};$('ics').onclick=()=>calendar(x,s);
 $('qa').onsubmit=e=>{e.preventDefault();ask($('question').value)};
 const costs=['Дорога за свой счёт','Жильё за весь срок','Жизнь и прочее','Мой лимит'];
 $('budget').querySelector('.cols').innerHTML=costs.map((title,i)=>`<label>${title}, ${x.unit}<input type="number" step="any" min="0" data-cost="${i}"></label>`).join('');
 $('budget').querySelectorAll('input').forEach(input=>input.value=s.costs[input.dataset.cost]??'');
 $('budget').onsubmit=e=>e.preventDefault();
 $('budget').oninput=e=>{
  const field=e.target;
  s.costs[field.dataset.cost]=field.validity.valid?field.value:'';
  save();keep();calculate()
 };
 function calculate(){
  const amount=(x.amount||0)+[0,1,2].reduce((sum,i)=>sum+Number(s.costs[i]||0),0);
  const incomplete=[0,1,2].some(i=>!s.costs[i]);
  const diff=s.costs[3]?amount-Number(s.costs[3]):null;
  $('budget').querySelector('output').textContent='Учтено '+amount.toLocaleString('ru-RU')+' '+x.unit+(x.amount?' вместе со взносом':' без возможных сборов')+(incomplete?'. Часть полей пуста.':'')+(diff>0?' Выше лимита на '+diff.toLocaleString('ru-RU')+' '+x.unit:diff!==null&&!incomplete?' В пределах лимита по введённым статьям.':'');
 }
 calculate();showChat();
 $('export').onclick=()=>{
  const text=[x.name,x.docs,explain(x),x.timing,x.cost,$('budget').querySelector('output').textContent,...costs.map((name,i)=>name+' — '+(s.costs[i]||'уточнить')+' '+x.unit),...x.steps.map((step,i)=>(s.done.includes(i)?'[x] ':'[ ] ')+step),'Контрольная дата — '+(s.date||'выбрать'),...x.links.map(l=>l[1])].join('\n');
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));link.download='Маршрут-'+active+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 };
 if(scroll)$('detail').scrollIntoView();
}
function choose(id,open){
 active=id;state.active=id;save();render();if(open){history.pushState({},'', '#program-'+id);showDetail(true);window.scrollTo(0,0)}else back(false);
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 const data=button.dataset;
 if(data.fav){toggleFav(data.fav);return}
 if(data.id){$('country').value=catalog.find(c=>c.id===data.id).code;filter='Все';$('search').value='';onlySaved=false;choose(catalog.filter(x=>x.code===$('country').value).sort((a,b)=>check(b).score-check(a).score)[0].id,false);}
 if(data.open)choose(data.open,true);
 if(data.filter){filter=data.filter;render()}
 if(data.ask)ask(data.ask);
});
$('detail').onchange=e=>{
 if(!e.target.hasAttribute('data-step'))return;
 const s=plan(),i=Number(e.target.dataset.step);
 s.done=s.done.filter(v=>v!==i);if(e.target.checked)s.done.push(i);save();keep();
};
function edit(profile){
 $('profile').reset();$('fileMsg').textContent='';
 for(const [name,value] of Object.entries(profile||{}))$('profile').elements.namedItem(name).value=value;
 $('profileDialog').showModal();
}
$('edit').onclick=()=>edit(state.profile);
$('close').onclick=()=>$('profileDialog').close();
$('sample').onclick=()=>edit({university:'НИУ ВШЭ',year:'Последние два курса бакалавриата',interests:'Анализ данных, математические модели',experience:'Python, исследовательский проект',level:'B2',months:'6',courses:'Статистика, анализ данных, этика технологий'});
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 const submit=$('profile').querySelector('.primary');submit.disabled=true;
 try{
 if(file.size>8388608)throw Error('Максимальный размер — 8 МБ.');
 let value='';
 if(/\.txt$/i.test(file.name))value=await file.text();
 else if(/\.pdf$/i.test(file.name)){
 $('fileMsg').textContent='Читаю учебный план…';
 const pdf=await import('./vendor/pdf.min.mjs');pdf.GlobalWorkerOptions.workerSrc='./vendor/pdf.worker.min.mjs';
 const doc=await pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise;
 for(let i=1;i<=Math.min(30,doc.numPages);i++){
 const page=await doc.getPage(i);const data=await page.getTextContent();
 value+=data.items.map(o=>o.str+(o.hasEOL?'\n':' ')).join('')+'\n'
 }
 await doc.destroy()
 }else throw Error('Выбери PDF или TXT.');
 if(!value.trim())throw Error('Текст не найден. Для скана введи предметы вручную.');
 $('profile').elements.courses.value=value.trim().slice(0,12000);$('fileMsg').textContent='Прочитано до 30 страниц и 12 000 знаков. Удали лишнее и оставь предметы нужного семестра.';
 }catch(err){$('fileMsg').textContent='Не удалось прочитать файл. '+(/^(Максимальный|Текст|Выбери)/.test(err.message)?err.message:'Вставь предметы вручную.')}finally{submit.disabled=false}
};
$('profile').onsubmit=e=>{
 e.preventDefault();state.profile=Object.fromEntries(new FormData(e.target));$('profileDialog').close();
 for(const s of Object.values(state.plans))s.messages=[];
 clearFilters();choose([...catalog].sort((a,b)=>check(b).score-check(a).score)[0].id,false);
};
render();route();
