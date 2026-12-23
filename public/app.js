'use strict';
const $=s=>document.querySelector(s);
const view=$('#view'), modal=$('#modal');
const sym={
  code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  database:'<ellipse cx="12" cy="5.5" rx="8" ry="3.5"/><path d="M4 6v12c0 5 16 5 16 0V6M4 12c0 5 16 5 16 0"/>',
  layers:'<path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
  cloud:'<path d="M6 19a4.5 4.5 0 0 1-1-9 7 7 0 0 1 13-1 5 5 0 0 1 0 10Z"/>',
  check:'<path d="M20 11V5H4v15h16v-5M9 11l3 3 10-10"/>',
  chat:'<path d="M20 3H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h4v4l6-4h6a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM7 8h10M7 13h6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.5M4 12h.5M4 18h.5"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  play:'<path d="M6 4v16l14-8Z" fill="currentColor"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  star:'<path d="m12 2 2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7Z" fill="currentColor"/>',
  book:'<path d="M5 3h14v18l-7-5-7 5Z"/>',
  ok:'<path d="m4 12 5 5L20 6"/>',
  cross:'<path d="m5 5 14 14M19 5 5 19"/>'
};
const ico=(name,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none">${sym[name]}</svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>crypto.randomUUID();
function validate(input){
 if(!input || typeof input.title!=='string'||!input.title.trim()||input.title.length>85||!Array.isArray(input.questions)||!input.questions.length||input.questions.length>30)throw Error('A quiz needs a title and 1 to 30 questions.');
 const questions=input.questions.map((q,i)=>{
 const text=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n;
 if(!q||!text(q.prompt,500)||!Array.isArray(q.choices)||q.choices.length!==4||q.choices.some(a=>!text(a,200))||new Set(q.choices.map(a=>a.trim().toLowerCase())).size!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>3)throw Error('Question '+(i+1)+' needs four distinct answers and one marked correct.');
 return {prompt:q.prompt.trim(),choices:q.choices.map(x=>x.trim()),answer:q.answer,why:typeof q.why==='string'?q.why.slice(0,500):''};
 });
 return {title:input.title.trim(),summary:String(input.summary||'A personal practice set.').slice(0,150),questions,category:'Personal',level:'Custom',icon:'book',tone:'violet'};
}
function shuffle(q){
 const slots=[0,1,2,3];
 for(let i=3;i;i--){const j=Math.floor(Math.random()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]];}
 return {...q,choices:slots.map(i=>q.choices[i]),answer:slots.indexOf(q.answer)};
}
function score(answers){return answers.reduce((n,q)=>n+Number(q.pick===q.answer),0)}
const stateKey='quizkiss-v1';
let mine=[],historyRows=[],volatile=false;
try{const state=JSON.parse(localStorage.getItem(stateKey)||'{}');mine=state.mine||[];historyRows=state.history||[];}catch{volatile=true}
function save(){
 try{localStorage.setItem(stateKey,JSON.stringify({mine,history:historyRows}));volatile=false}
 catch{volatile=true;flash('Storage unavailable. Changes are only available in this tab.');}
 $('footer').classList.toggle('volatile',volatile);
}
let toast;
function flash(t){const el=$('#feedback');el.textContent=t;el.classList.add('shown');clearTimeout(toast);toast=setTimeout(()=>el.classList.remove('shown'),3800)}
function ask(title,body,ok='Confirm',info=false){
 modal.querySelector('h2').textContent=title;modal.querySelector('p').textContent=body;
 modal.querySelector('[value=yes]').textContent=ok;modal.querySelector('[value=cancel]').hidden=info;
 modal.returnValue='';modal.showModal();
 return new Promise(done=>modal.onclose=()=>done(modal.returnValue==='yes'));
}
let page='discover',filter='All',search='',game=null,editing='',current=null;
const find=id=>[...decks,...mine].find(q=>q.id===id);
const tag=q=>`<div class="tile ${q.tone}">${ico(q.icon,26)}</div>`;
const meta=q=>`<span class="meta">${ico('list',16)} ${q.questions.length} question${q.questions.length===1?'':'s'} <i></i> ${ico('clock',15)} ${Math.max(1,Math.ceil(q.questions.length*.55))} min</span>`;
function layout(name,html){
 page=name;
 document.querySelectorAll('nav a').forEach(el=>el.classList.toggle('active',el.hash==='#'+name));
 view.innerHTML=html;
 window.scrollTo(0,0);
}
function card(q){
 const custom=q.category==='Personal';
 return `<article class="card"><div class="row">${tag(q)}<span class="badge">${esc(q.level)}</span></div><h3>${esc(q.title)}</h3><p>${esc(q.summary)}</p><div class="row low">${meta(q)}<button class="go" data-action="play" data-id="${esc(q.id)}" aria-label="Start ${esc(q.title)}">${ico('arrow',19)}</button></div>
 ${custom?`<div class="row edits">${['Edit','Export','Delete'].map(a=>`<button class="text" data-action="${a.toLowerCase()}" data-id="${esc(q.id)}">${a}</button>`).join('')}</div>`:''}</article>`
}
function drawCards(){
 const rows=decks.filter(q=>(filter==='All'||filter===q.category)&&(q.title+' '+q.category+' '+q.summary).toLowerCase().includes(search.trim().toLowerCase()));
 $('#cards').innerHTML=rows.map(card).join('')||'<div class="empty">No quizzes match. <button class="text" data-action="clear">Clear filters</button></div>';
 document.querySelectorAll('.chip').forEach(el=>el.setAttribute('aria-pressed',el.dataset.id===filter?'true':'false'));
}
function discover(){
 const q=decks[0],tabs=['All',...new Set(decks.map(q=>q.category))];
 layout('discover',`<section class="hero"><div class="left"><div class="eyebrow">${ico('star',15)} Featured quiz</div>
 <h1>Think you know <em>SQL?</em></h1><p>Five quick questions on joins, filters and queries.</p>
 <div class="actions"><button class="primary" data-action="play" data-id="sql">${ico('play',15)} Start quiz</button>${meta(q)}</div></div><img src="cards.svg" alt=""></section>
 <div class="row browse"><h2>Explore quizzes</h2><label class="search">${ico('search')}<input id="search" type="search" autocomplete="off" aria-label="Search quizzes" placeholder="Search quizzes" value="${esc(search)}"></label></div>
 <div class="chips">${tabs.map(t=>`<button class="chip" data-action="filter" data-id="${t}">${t}</button>`).join('')}</div><section id="cards" class="grid" aria-live="polite"></section>`);
 $('#search').oninput=e=>{search=e.target.value;drawCards()};drawCards();
}
function personal(){
 layout('mine',`<div class="row heading"><h1>My quizzes</h1><button data-action="import">Import JSON</button></div>
 <p>Create a quiz or import a file shared with you. Export a copy to keep it on another device.</p>
 <div class="grid">${mine.map(card).join('')}<button class="create" data-action="new"><span>+</span> Create a quiz</button></div>`)
}
function play(id){
 const q=find(id);if(!q)return discover();
 game={id,title:q.title,questions:q.questions.map(shuffle),idx:0};
 question();
}
function question(){
 const {idx,questions,title}=game;const q=questions[idx],checked=q.pick!==undefined;
 layout('play',`<div class="narrow"><div class="row"><div class="quiztitle">${esc(title)}</div><button class="text" data-action="exit">Exit quiz ${ico('cross',16)}</button></div>
 <progress value="${idx+Number(checked)}" max="${questions.length}"></progress>
 <section class="panel"><div class="eyebrow">Question ${idx+1} of ${questions.length}</div><h2>${esc(q.prompt)}</h2>
 <div class="choices">${q.choices.map((c,i)=>`<button data-action="choose" data-id="${i}" class="choice ${checked?i===q.answer?'right':i===q.pick?'wrong':'':''}" ${checked?'disabled':''}><b>${'ABCD'[i]}</b>${esc(c)}${checked&&i===q.answer?ico('ok'):checked&&i===q.pick?ico('cross'):''}</button>`).join('')}</div>
 ${checked?`<div class="explain" role="status"><strong>${q.pick===q.answer?'Correct!':'Correct answer: '+esc(q.choices[q.answer])}</strong> ${esc(q.why)}</div><div class="end"><button class="primary" data-action="next">${idx===questions.length-1?'See results':'Next question'} ${ico('arrow')}</button></div>`:'<small>Choose one answer to see the explanation.</small>'}</section></div>`)
 if(checked)view.querySelector('[data-action=next]').focus({preventScroll:true});
}
function complete(){
 const {id,title,questions}=game;
 current={uid:uid(),id,title,questions,at:Date.now(),points:score(questions)};
 historyRows.unshift(current);historyRows.length=Math.min(40,historyRows.length);
 game=null;save();review(current);
}
function review(r){
 const percent=Math.round(100*r.points/r.questions.length);
 layout('results',`<div class="narrow"><section class="hero result"><div><div class="eyebrow">Quiz complete</div><h1>${r.points} / ${r.questions.length} correct</h1><p>${esc(r.title)}</p></div><strong>${percent}%</strong></section>
 <div class="row heading"><h2>Answer review</h2><div class="actions"><button data-action="results">All results</button>${find(r.id)?`<button class="primary" data-action="play" data-id="${esc(r.id)}">Retry</button>`:''}</div></div>
 ${r.questions.map((q,i)=>`<section class="panel review"><span class="${q.pick===q.answer?'yes':'no'}">${q.pick===q.answer?'Correct':'Incorrect'}</span><h3>${i+1}. ${esc(q.prompt)}</h3><p>Your answer: ${esc(q.choices[q.pick])}</p>${q.answer!==q.pick?`<p>Correct answer: ${esc(q.choices[q.answer])}</p>`:''}<p>${esc(q.why)}</p></section>`).join('')}</div>`)
}
function results(){
 layout('results',`<div class="row heading"><h1>Results</h1>${historyRows.length?'<button class="text" data-action="erase">Clear history</button>':''}</div><p>Up to 40 recent attempts on this browser.</p>
 ${historyRows.map(r=>`<button class="record" data-action="review" data-id="${esc(r.uid)}"><span>${esc(r.title)}<small>${new Date(r.at).toLocaleString()}</small></span><strong>${r.points}/${r.questions.length}</strong>${ico('arrow')}</button>`).join('')||'<section class="empty">Complete your first quiz to see your scores here. <button class="text" data-action="discover">Explore quizzes</button></section>'}`)
}

function addQuestion(q){
 if(document.querySelectorAll('fieldset').length>=30)return flash('Maximum 30 questions per quiz.');
 const n=uid();
 $('#fields').insertAdjacentHTML('beforeend',`<fieldset class="panel"><div class="row"><strong class="number"></strong><button type="button" class="text" data-action="remove">Remove</button></div>
 <label>Question<input class="prompt" required maxlength="500" placeholder="What would you like to ask?" value="${esc(q?.prompt)}"></label>
 <small>Select the circle next to the correct answer.</small>
 ${[0,1,2,3].map(i=>`<div class="answer"><input type="radio" name="${n}" required aria-label="Mark option ${'ABCD'[i]} correct" value="${i}" ${q?.answer===i?'checked':''}><input type="text" class="option" required aria-label="Option ${'ABCD'[i]}" maxlength="200" placeholder="Option ${'ABCD'[i]}" value="${esc(q?.choices[i])}"></div>`).join('')}
 <label>Explanation (optional)<textarea rows="2" class="why" maxlength="500">${esc(q?.why)}</textarea></label></fieldset>`);
 renumber();
}
function renumber(){document.querySelectorAll('fieldset').forEach((field,i,all)=>{
 field.querySelector('.number').textContent='Question '+(i+1);field.querySelector('button').hidden=all.length===1;
})}
function builder(q){
 editing=q?.id||'';
 layout('editor',`<form class="narrow editor" id="builder"><div class="row heading"><h1>${q?'Edit quiz':'Create quiz'}</h1><button class="text" data-action="mine" type="button">Cancel</button></div>
 <section class="panel"><label>Quiz title<input id="title" required maxlength="85" placeholder="e.g. JavaScript fundamentals" value="${esc(q?.title)}"></label><label>Short description<input id="desc" maxlength="150" placeholder="What will people practice?" value="${esc(q?.summary)}"></label></section>
 <div id="fields"></div><div class="row"><button data-action="more" type="button">+ Add question</button><button class="primary" type="submit">Save quiz</button></div></form>`);
 if(q)q.questions.forEach(addQuestion);else addQuestion();
 $('#builder').onsubmit=e=>{
  e.preventDefault();
  try{
   const draft={title:$('#title').value,summary:$('#desc').value,questions:[...document.querySelectorAll('fieldset')].map(el=>({prompt:el.querySelector('.prompt').value,choices:[...el.querySelectorAll('.option')].map(x=>x.value),answer:Number(el.querySelector(':checked').value),why:el.querySelector('.why').value}))};
   const item={...validate(draft),id:editing||uid()};
   mine=[item,...mine.filter(q=>q.id!==editing)];save();personal();if(!volatile)flash('Quiz saved.');
  }catch(err){flash(err.message)}
 };
}
function download(q){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(q,null,2)],{type:'application/json'}));
 a.download=(q.title.replace(/[^a-z0-9_-]+/gi,'-').slice(0,48)||'quiz')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
$('#upload').onchange=async event=>{
 const file=event.target.files[0];event.target.value='';if(!file)return;
 try{
  if(file.size>256000)throw Error('File exceeds 250 KB.');
  const q={...validate(JSON.parse(await file.text())),id:uid()};mine.unshift(q);save();personal();if(!volatile)flash('Quiz imported.');
 }catch(e){flash(e instanceof SyntaxError?'Choose a valid QuizKiss JSON file.':e.message)}
};
document.addEventListener('click',async event=>{
 const el=event.target.closest('[data-action],a[href^="#"]');if(!el)return;
 event.preventDefault();const act=el.dataset.action||el.hash.slice(1);const id=el.dataset.id;
 if(['new','mine','discover','results','exit'].includes(act)){
  if(page==='editor'&&!await ask('Discard changes?','Changes since your last save will be lost.','Discard'))return;
  if(page==='play'&&!await ask('Leave this quiz?','This attempt will not count toward your results.','Leave'))return;
  game=null;
 }
 switch(act){
  case 'discover':case 'exit':case 'clear':filter='All';search='';discover();break;
  case 'mine':personal();break;
  case 'results':results();break;
  case 'filter':filter=id;drawCards();break;
  case 'play':play(id);break;
  case 'choose':if(game&&game.questions[game.idx].pick===undefined){game.questions[game.idx].pick=Number(id);question()}break;
  case 'next':if(game&&game.questions[game.idx].pick!==undefined){if(++game.idx<game.questions.length)question();else complete()}break;
  case 'review':review(historyRows.find(r=>r.uid===id));break;
  case 'new':builder();break;
  case 'edit':builder(find(id));break;
  case 'more':addQuestion();document.querySelector('fieldset:last-child .prompt').focus();break;
  case 'remove':el.closest('fieldset').remove();renumber();break;
  case 'delete':if(await ask('Delete quiz?',find(id).title+' will be removed. Your past attempts will remain in Results.','Delete')){mine=mine.filter(q=>q.id!==id);save();personal()}break;
  case 'erase':if(await ask('Clear all results?','This removes saved attempts on this browser. Your quizzes stay available.','Clear history')){historyRows=[];save();results()}break;
  case 'export':download(find(id));break;
  case 'import':$('#upload').click();break;
  case 'help':await ask('How QuizKiss works','Pick a quiz and choose one answer per question. Review your score and explanations under Results. Create your own quizzes under My quizzes and share them as JSON files. Scores and custom quizzes stay in this browser. Clearing site data removes them. Use this for practice, not secure exams.','Got it',true);break;
 }
});
if(volatile){$('footer').classList.add('volatile');flash('Storage unavailable. Your progress will only last in this tab.');}
discover();
