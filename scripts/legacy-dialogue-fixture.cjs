// Archived choices can still be present in an older save. Check that the live
// script refuses them first, then exercise the historical branch in isolation.
const assert=require('node:assert/strict');
module.exports=function archivedChoice(E,book,state,choice,id){
  const line=state.conversation.node;
  const event={type:'choose',line,choice,id};
  assert.equal(E.transact(state,book,event).changed,false,line+' / '+choice+' should be hidden');
  const archived=structuredClone(book);
  const option=archived.nodes[line].choices.find(c=>c.id===choice);
  assert(option?.retired||(option?.category==='main'&&option.priority>0),line+' / '+choice+' must exist in the archive');
  Object.assign(option,{retired:false,priority:-1});
  const result=E.transact(state,archived,event);
  assert(result.changed,line+' / '+choice+' in the previous script');
  return result.state;
};
