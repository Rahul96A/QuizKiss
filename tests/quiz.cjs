const assert=require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = filename=>fs.readFileSync(path.resolve(__dirname,'../public',filename),'utf8');
const script=read('questions.js')+'\n'+read('app.js');
function runQuizTests(){
 const saved=new Map();
 const storage={getItem:key=>saved.get(key),setItem:(key,v)=>saved.set(key,v)};
 const nodes={};
 const node=k=>nodes[k]??={classList:{add(){},remove(){},toggle(){}},focus(){},setAttribute(){},querySelector:node,insertAdjacentHTML(where,s){this.innerHTML=(this.innerHTML||'')+s}};
 const doc={querySelector:node,querySelectorAll(){return[]},addEventListener(){}};
 let seq=0;
 const loadApp=()=>new Function('document','window','crypto','localStorage',script+'\nreturn {validate,score,shuffle,esc,decks,play,question,complete,results,personal,builder,view,review,get state(){return {game,historyRows,current}}};')(doc,{scrollTo(){}},{randomUUID:()=>'id-'+(++seq)},storage);
 const app=loadApp();
 assert.equal(app.decks.length,6);
 assert.equal(app.decks.flatMap(q=>q.questions).length,30);
 assert.ok(nodes['#cards'].innerHTML.includes('SQL essentials'));
 assert.equal(new Set(app.decks.map(q=>q.id)).size,6);
 for(const deck of app.decks){
  app.validate(deck);
  for(const q of deck.questions){
   for(let i=0;i<50;i++){
    const s=app.shuffle(q);
    assert.equal(s.choices[s.answer],q.choices[q.answer]);
    assert.equal(new Set(s.choices).size,4);
   }
  }
  app.play(deck.id);
  const state=app.state;
  state.game.questions.forEach((q,i)=>{
    state.game.idx=i;
    q.pick=i%2===0?q.answer:(q.answer+1)%4;
    app.question();
    assert.ok(app.view.innerHTML.includes('explain'));
  });
  app.complete();
  assert.equal(app.state.current.points,3);
  assert.ok(app.view.innerHTML.includes('60%'));
 }
 assert.equal(loadApp().state.historyRows.length,6);
 assert.throws(()=>app.validate({title:'',questions:[]}));
 assert.throws(()=>app.validate({title:'Test',questions:[{prompt:'Example',choices:['a','A','b','c'],answer:0}]}));
 assert.equal(app.esc('<b>'), '&lt;b&gt;');
 app.builder();
 assert.ok(nodes['#fields'].innerHTML.includes('Option A'));
 app.results();
 assert.ok(app.view.innerHTML.includes('3/5'));
 console.log('PASS: six quizzes, 30 questions, 1500 answer shuffles, scoring, review, storage reload, validation, escaping and editor template.');
}
runQuizTests();
