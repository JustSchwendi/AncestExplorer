// Fachliche Prüfungen für das Lösen und Austauschen von Demo-Beziehungen.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict')
function setup(saved=null) {
  const storage={value:saved,getItem(){return this.value},setItem(k,v){this.value=v}}
  const ctx=vm.createContext({console,Set,Map,Math,localStorage:storage})
  vm.runInContext('function fanView(){}',ctx)
  for(const name of ['data.js','views.js','editor.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,name),'utf8'),ctx)
  vm.runInContext(`const state={id:'josef',view:'tree',family:'dragovits'};const familyKey=f=>Object.keys(families).find(k=>families[k]===f);const modal={close(){}};const render=()=>{};let replacement='',problem='';const $=s=>s==='select[name="replacement"]'?{value:replacement}:s==='.editor-error'?{set textContent(v){problem=v},hidden:true,focus(){}}:null;`,ctx)
  return {ctx,storage,run:s=>vm.runInContext(s,ctx)}
}
{
  const {run,storage}=setup()
  run(`relationEdit={anchor:'marie',scope:'all',kind:'parent',other:'josef',family:'',operation:'remove'};editorApplyRelation()`)
  assert.deepEqual([...run(`parentsOf('marie')`)],['elisabeth'])
  assert.deepEqual([...run(`parentsOf('karl')`)],['josef','elisabeth'])
  assert.deepEqual([...run(`partnersOf('josef')`)],['elisabeth'])
  const reloaded=setup(storage.value)
  assert.deepEqual([...reloaded.run(`parentsOf('marie')`)],['elisabeth'])
}
{
  const {run}=setup()
  run(`replacement='janos';relationEdit={anchor:'marie',scope:'all',kind:'parent',other:'josef',family:'',operation:'replace'};editorApplyRelation()`)
  assert.deepEqual([...run(`parentsOf('marie')`)],['elisabeth','janos'])
  assert.deepEqual([...run(`parentsOf('karl')`)],['josef','elisabeth'])
  assert.equal(run(`partnersOf('elisabeth').includes('janos')`),false)
}
{
  const {run}=setup()
  run(`relationEdit={anchor:'josef',scope:'all',kind:'partner',other:'elisabeth',family:'dragovits',operation:'remove'};editorApplyRelation()`)
  assert.equal(run(`partnersOf('josef').includes('elisabeth')`),false)
  assert.deepEqual([...run(`parentsOf('marie')`)],['josef','elisabeth'])
  assert.equal(run(`eventsFor('josef').some(e=>e.type==='Heirat')`),false)
  assert.equal(run(`families.dragovits.wedding`),'24.05.1887')
}
{
  const {run}=setup()
  run(`relationEdit={anchor:'marie',scope:'relative',kind:'sibling',other:'karl',family:'',operation:'remove'};editorApplyRelation()`)
  assert.equal(run(`parentsOf('karl').length`),0)
  assert.deepEqual([...run(`parentsOf('marie')`)],['josef','elisabeth'])
  assert.deepEqual([...run(`parentsOf('annie')`)],['josef','elisabeth'])
}
{
  const {run}=setup()
  run(`replacement='patin';relationEdit={anchor:'josef',scope:'all',kind:'child',other:'karl',family:'dragovits',operation:'replace'};editorApplyRelation()`)
  assert.deepEqual([...run(`parentsOf('karl')`)],['elisabeth'])
  assert.deepEqual([...run(`parentsOf('patin')`)],['josef'])
  assert.deepEqual([...run(`parentsOf('marie')`)],['josef','elisabeth'])
}
{
  const {run}=setup()
  run(`replacement='marie';relationEdit={anchor:'josef',scope:'all',kind:'parent',other:'andreas',family:'',operation:'replace'};editorApplyRelation()`)
  assert.match(run('problem'),/Abstammungskreis/)
  assert.deepEqual([...run(`parentsOf('josef')`)],['andreas','maria'])
}
{
  const {run}=setup()
  run(`families.single={name:'Josef – Patin',parents:['josef','patin'],children:[],relationship:'partner'};relationEdit={anchor:'josef',scope:'all',kind:'partner',other:'patin',family:'single',operation:'remove'};editorApplyRelation()`)
  assert.deepEqual([...run(`families.single.parents`)],['josef'])
  assert.equal(run(`partnersOf('josef').includes('patin')`),false)
}
console.log('Beziehungen lösen, austauschen und lokal wiederherstellen OK')
