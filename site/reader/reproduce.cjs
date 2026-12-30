/* Movement of Nothing · finite symbolic experiment.
 * See proof.md for the precise interpretation and its limits. No network or DOM.
 */
const Seed = (() => {
  "use strict";
  const PLUS = "B⁺", MINUS = "B⁻";
  const opposite = op => op === PLUS ? MINUS : PLUS;
  function limit(n, max) {
    if (!Number.isInteger(n) || n < 0 || n > max) {
      throw new RangeError("Choose an integer between 0 and " + max + ".");
    }
  }

  // Hash-cons ordered tuples. Sharing is local to a computation, never global.
  // Pointers, not expanded strings, represent shared subtrees during evaluation.
  function arena() {
    const table = new Map();
    function make(op, left, right) {
      const key = op + ":" + (left?.id ?? "") + ":" + (right?.id ?? "");
      if (!table.has(key)) {
        table.set(key, Object.freeze({id: table.size, op, left, right}));
      }
      return table.get(key);
    }
    const s = make("s");
    const R = x => make("R", x);
    const pair = (op, x, y) => make(op, x, y);
    const rendered = new Map();
    function print(t) {
      if (rendered.has(t)) return rendered.get(t);
      const value = t.op === "s" ? "s" : t.op === "R" ? "R(" + print(t.left) + ")" :
        t.op + "(" + print(t.left) + "," + print(t.right) + ")";
      rendered.set(t, value);
      return value;
    }
    return {s, R, pair, print};
  }

  // Normalize a role term under an accumulated rejection parity.
  // The minus case uses the derived law in proof.md, never a swap of arguments.
  function normalizer(a) {
    const cache = [new Map(), new Map()];
    function visit(t, parity = 0) {
      const found = cache[parity].get(t);
      if (found) return found;
      let out;
      if (t.op === "s") out = parity ? a.R(a.s) : a.s;
      else if (t.op === "R") out = visit(t.left, 1 - parity);
      else out = a.pair(parity ? opposite(t.op) : t.op,
                        visit(t.left, parity), visit(t.right, parity));
      cache[parity].set(t, out);
      return out;
    }
    return visit;
  }

  function countNodes(t) {
    const seen = new Set();
    function walk(node) {
      if (!node || seen.has(node)) return;
      seen.add(node);
      walk(node.left);
      walk(node.right);
    }
    walk(t);
    return seen.size;
  }

  function run(k = 3) {
    limit(k, 10);
    const a = arena(), b = arena(), norm = normalizer(a);
    let roleN = a.s, roleE = a.s;
    // Independent oriented recursion. No normalizer calls or role-view inputs.
    let orientedN = b.s, pos = b.s, neg = b.R(b.s);
    const rows = [];
    for (let i = 0; i <= k; i++) {
      const N = a.print(norm(roleN)), E = a.print(norm(roleE));
      const n = b.print(orientedN), e = b.print(pos);
      rows.push({k: i, N, E, n, e, rawN: a.print(roleN), rawE: a.print(roleE),
                 equal: N === n && E === e, nodes: countNodes(pos)});
      if (i === k) break;
      roleN = a.R(roleE);
      roleE = a.pair(PLUS, roleE, roleN);
      orientedN = neg;
      [pos, neg] = [b.pair(PLUS, pos, neg), b.pair(MINUS, neg, pos)];
    }
    return rows;
  }

  // A finite round applies each operation once to the entire preceding set.
  function branch(depth = 2) {
    limit(depth, 3);
    const a = arena(), norm = normalizer(a), all = new Set([a.s]);
    const layers = [{depth: 0, added: 1, total: 1, terms: ["s"]}];
    for (let i = 1; i <= depth; i++) {
      const prior = [...all], terms = [];
      function keep(t) {
        if (all.has(t)) return;
        all.add(t);
        terms.push(a.print(t));
      }
      for (const x of prior) keep(norm(x, 1));
      for (const x of prior) {
        for (const y of prior) {
          keep(a.pair(PLUS, x, y));
          keep(a.pair(MINUS, x, y));
        }
      }
      layers.push({depth: i, added: terms.length, total: all.size, terms});
    }
    return layers;
  }

  // Parse the displayed syntax as data. ASCII B+ and B- are accepted for typing.
  function parse(input, a) {
    if (typeof input !== "string") throw new TypeError("A term must be text.");
    if (input.length > 65536) throw new RangeError("Term too long.");
    const src = input.replace(/\s+/gu, "").replace(/B\+/gu, PLUS).replace(/B[-−]/gu, MINUS);
    let at = 0;
    function eat(char) {
      if (src[at] !== char) throw new SyntaxError("Expected " + char + " at " + at);
      at++;
    }
    function term(depth) {
      if (depth > 128) throw new RangeError("Term nested too deeply.");
      if (src[at] === "s") { at++; return a.s; }
      if (src[at] === "R") {
        at++;
        eat("(");
        const x = term(depth + 1);
        eat(")");
        return a.R(x);
      }
      const op = src.slice(at, at + 2);
      if (op !== PLUS && op !== MINUS) throw new SyntaxError("Expected s, R or a bundle at " + at);
      at += 2;
      eat("(");
      const left = term(depth + 1);
      eat(",");
      const right = term(depth + 1);
      eat(")");
      return a.pair(op, left, right);
    }
    const out = term(0);
    if (at !== src.length) throw new SyntaxError("Unexpected suffix at " + at);
    return out;
  }

  function normalize(term) {
    const a = arena();
    return a.print(normalizer(a)(parse(term, a)));
  }

  // Evaluate the input tree directly. This permits checking raw terms against
  // normal forms in models which satisfy extra laws such as commutativity.
  function read(term, context = "union", seed = 0) {
    if (context !== "union" && context !== "intersection") throw new RangeError("Unknown context.");
    limit(seed, 1);
    const a = arena(), root = parse(term, a), memo = new Map();
    const join = context === "union" ? PLUS : MINUS;
    function evaluate(t) {
      if (memo.has(t)) return memo.get(t);
      let answer;
      if (t.op === "s") answer = seed;
      else if (t.op === "R") answer = 1 - evaluate(t.left);
      else {
        const x = evaluate(t.left), y = evaluate(t.right);
        answer = t.op === join ? Math.max(x, y) : Math.min(x, y);
      }
      memo.set(t, answer);
      return answer;
    }
    return String(evaluate(root));
  }
  return Object.freeze({run, branch, normalize, read});
})();
if (typeof module !== "undefined" && module.exports) module.exports = Seed;

// An ordered expression with one free input X. No evaluation of JavaScript strings.
const Trace=(()=>{
 const X='X', seed=['+',X,['R',X]];
 const examples=[seed,['+',['R',X],X],['-',X,['R',X]],['+',X,X],['R',['R',X]]];
 function pack(p){
  if(p===X)return 's';
  const [o,x,y]=p;
  if(o==='R')return 'B⁻(s,'+pack(x)+')';
  const pair='B⁺('+pack(x)+','+pack(y)+')';
  return o==='+'?pair:'B⁻(R(s),'+pair+')';
 }
 function unpack(s){
  if(s.length>4000)throw Error('Code exceeds 4,000 characters.');
  let i=0;
  function take(t){if(!s.startsWith(t,i))return false;i+=t.length;return true}
  function need(t){if(!take(t))throw Error('Expected '+t+' at position '+(i+1))}
  function parse(depth){
   if(depth>14)throw Error('Description too deep.');
   if(take('s'))return X;
   if(take('B⁻(s,')){let x=parse(depth+1);need(')');return ['R',x]}
   let minus=take('B⁻(R(s),');need('B⁺(');let a=parse(depth+1);need(',');let b=parse(depth+1);need(')');if(minus)need(')');return [minus?'-':'+',a,b]
  }
  const p=parse(0);if(i!==s.length)throw Error('Unexpected suffix.');return p
 }
 function apply(p,x){
  if(p===X)return x;
  let a=apply(p[1],x);
  return p[0]==='R'?'R('+a+')':(p[0]==='+'?'B⁺(':'B⁻(')+a+','+apply(p[2],x)+')'
 }
 function run(index,k,self=false){
  const code=pack(examples[index]),p=unpack(code),start=self?code:'s';
  let x=start,ref=start,rows=[],first=null;
  for(let i=0;i<=k;i++){
   const raw=i?apply(p,x):x,prior=x;
   x=Seed.normalize(raw);
   if(i)ref=Seed.normalize('B⁺('+ref+',R('+ref+'))');
   if(ref!==x&&first===null)first=i;
   rows.push({i,prior,raw,x,ref,leaves:x.split('s').length-1});
  }
  return {code,rule:apply(p,'X'),roundtrip:pack(p)===code,first,rows}
 }
 function meanings(term){
  return ['union','intersection'].flatMap(c=>[0,1].map(b=>({c,b,value:+Seed.read(term,c,b)})))
 }
 function check(){
  let set=['X'];
  for(let i=0;i<2;i++){let old=set;set=['X',...old.map(x=>['R',x])];for(let op of ['+','-'])for(let a of old)for(let b of old)set.push([op,a,b])}
  for(let p of set){let c=pack(p);if(Seed.normalize(c)!==c||JSON.stringify(unpack(c))!==JSON.stringify(p))throw Error('Codec error')}
  const a=run(0,10),baseline=Seed.run(10);
  if(!a.rows.every((r,i)=>r.x===baseline[i].E&&r.x===baseline[i].e))throw Error('Replay failed');
  if(run(1,2).first!==1||run(0,5,true).first!==null)throw Error('Control failed');
  return {programs:set.length,replayed:a.rows.length,controlDivergesAt:1}
 }
 return Object.freeze({run,check,meanings,pack,unpack,apply});
})();
if(typeof module!=='undefined'&&module.exports)module.exports.Trace=Trace;

// Finite interpreter identification. Table bits describe choices; the traversal is supplied.
const Interpreter=(()=>{
 const X='X',rx=['R',X];
 const probes=[['+',X,rx],['-',X,rx],['+',X,['-',X,rx]],['R',['R',X]],['+',X,X]];
 const ids=Array.from({length:32},(_,i)=>i);
 function table(id){
  if(!ids.includes(id))throw RangeError('Unknown table');
  let leaf=i=>(id>>i)&1?'R(s)':'s';
  return 'B⁺('+leaf(0)+',B⁺(B⁺('+leaf(1)+','+leaf(2)+'),B⁺('+leaf(3)+','+leaf(4)+')))';
 }
 function loadTable(code){
  const m=/^B⁺\((s|R\(s\)),B⁺\(B⁺\((s|R\(s\)),(s|R\(s\))\),B⁺\((s|R\(s\)),(s|R\(s\))\)\)\)$/.exec(code);
  if(!m||m[0]!==code)throw SyntaxError('Invalid table');
  return m.slice(1).map(v=>v!=='s');
 }
 // Walk the encoded instruction directly, consuming a constructor before each descent.
 function fold(code,input,settings,log){
  if(typeof code!=='string'||code.length>4000||typeof input!=='string'||input.length>8192)throw RangeError('Input too large');
  const [skip,pflip,pswap,mflip,mswap]=loadTable(settings);
  let i=0,work=0;
  function take(token){if(!code.startsWith(token,i))return false;i+=token.length;return true}
  function need(token){if(!take(token))throw SyntaxError('Expected '+token+' at '+i)}
  function walk(depth){
   if(depth>14)throw RangeError('Instruction too deep');
   let tag,out;
   if(take('s')){tag='X';out=input}
   else if(take('B⁻(s,')){tag='R';let x=walk(depth+1);need(')');out=skip?x:'R('+x+')'}
   else{
    let neg=take('B⁻(R(s),');need('B⁺(');let a=walk(depth+1);need(',');let b=walk(depth+1);need(')');if(neg)need(')');
    tag=neg?'B⁻':'B⁺';
    if(neg?mswap:pswap)[a,b]=[b,a];
    out=((neg?!mflip:pflip)?'B⁻':'B⁺')+'('+a+','+b+')'
   }
   work+=out.length;if(work>250000)throw RangeError('Expansion too large');
   if(log)log.push({tag,out});return out
  }
  let raw=walk(0);if(i!==code.length)throw SyntaxError('Unexpected suffix');
  return Seed.normalize(raw)
 }
 function observe(p,id,bitOnly=false){
  let t=fold(Trace.pack(p),'s',table(id));
  return bitOnly?Trace.meanings(t).map(m=>m.value).join(''):t
 }
 function match(progs,target,bitOnly=false){
  const want=progs.map(p=>observe(p,target,bitOnly));
  return ids.filter(i=>progs.every((p,j)=>observe(p,i,bitOnly)===want[j]))
 }
 function check(){
  const fail=m=>{throw Error(m)};
  let set=[X];
  for(let height=1;height<=2;height++){let prev=set;set=[X,...prev.map(a=>['R',a])];for(let op of ['+','-'])for(let a of prev)for(let b of prev)set.push([op,a,b])}
  let checks=0;
  for(let p of set)for(let x of ['s','R(s)','B⁻(R(s),s)',Trace.pack(p)]){
   if(fold(Trace.pack(p),x,table(0))!==Seed.normalize(Trace.apply(p,x)))fail('Independent traversal');
   checks++;
  }
  const remaining=probes.map(p=>match([p],0).length);
  if(remaining.join()!=='4,4,1,32,16')fail('Identification counts');
  for(let id of ids){
   if(Seed.normalize(table(id))!==table(id))fail('Table normalization');
   if(!loadTable(table(id)).every((v,i)=>Number(v)===((id>>i)&1)))fail('Table readback');
   for(let p of set)if(observe(p,id,true)!==observe(p,id^20,true))fail('Order visibility');
  }
  let x='s';for(let row of Seed.run(10)){
   if(x!==row.E)fail('Replay');
   if(row.k<10)x=fold(Trace.pack(probes[0]),x,table(0));
  }
  const all=match(set,0,true);
  if(all.join()!=='0,4,16,20')fail('Commutative ambiguity');
  return {tables:32,foldComparisons:checks,orderedSurvivors:remaining,booleanSurvivors:all,orderChecks:ids.length*set.length}
 }
 return Object.freeze({table,loadTable,fold,observe,match,probes,check});
})();

// One observation determines the five choices in this particular family.
const Recognition=(()=>{
 const X='X',probe=['+',['R',X],['-',X,['+',X,X]]];
 const ids=Array.from({length:32},(_,i)=>i);
 function recover(answer){
  // Inspect only the answer. No target id or lookup table is supplied.
  if(typeof answer!=='string'||answer.length>64)throw Error('Expected one four-leaf answer');
  let i=0;
  function read(depth){
   if(depth>3)throw Error('Unexpected depth');
   for(const mark of ['R(s)','s'])if(answer.startsWith(mark,i)){i+=mark.length;return {mark}}
   let sign=answer.slice(i,i+2);i+=2;
   if(!['B⁺','B⁻'].includes(sign)||answer[i++]!=='(')throw Error('Expected a bundle');
   const l=read(depth+1);if(answer[i++]!==',')throw Error('Expected comma');
   const r=read(depth+1);if(answer[i++]!==')')throw Error('Expected closing parenthesis');
   return {sign,l,r};
  }
  const root=read(0);
  function split(t){
   if(!t.sign||!!t.l.mark===!!t.r.mark)throw Error('Expected one leaf and one branch');
   return t.l.mark?[false,t.l,t.r]:[true,t.r,t.l]
  }
  const [pSwap,leaf,mid]=split(root),[mSwap,next,last]=split(mid);
  if(i!==answer.length||next.mark!=='s'||last.sign!==root.sign||last.l.mark!=='s'||last.r.mark!=='s')throw Error('Answer outside this model');
  const flags=[leaf.mark==='s',root.sign==='B⁻',pSwap,mid.sign==='B⁺',mSwap];
  const id=flags.reduce((n,b,j)=>n+(Number(b)<<j),0);
  return {id,flags,table:Interpreter.table(id)}
 }
 function predict(answer,program,input='s'){
  return Interpreter.fold(Trace.pack(program),input,recover(answer).table)
 }
 function classes(){
  const m=new Map();
  for(let i of ids){
   const key=Interpreter.probes.slice(0,2).map(p=>Interpreter.observe(p,i,true)).join(' / ');
   if(!m.has(key))m.set(key,[]);m.get(key).push(i)
  }
  return Object.fromEntries(m)
 }
 function check(){
  let programs=[X],counts=[],winners=[],comparisons=0;
  for(let h=0;h<=3;h++){
   if(h){let prev=programs;programs=[X,...prev.map(x=>['R',x])];for(let op of ['+','-'])for(let x of prev)for(let y of prev)programs.push([op,x,y])}
   counts.push(programs.length);
   winners.push(programs.filter(p=>new Set(ids.map(i=>Interpreter.observe(p,i))).size===32).length)
  }
  for(let id of ids){
   const answer=Interpreter.observe(probe,id),state=recover(answer);
   if(state.id!==id)throw Error('Recovery '+id);
   // Compare to a separately defined recursive interpretation on the raw program.
   function expected(p){
    if(p===X)return 's';
    let a=expected(p[1]);
    if(p[0]==='R')return (id&1)?a:'R('+a+')';
    let b=expected(p[2]),plus=p[0]==='+';
    if(id&(plus?4:16))[a,b]=[b,a];
    return (plus!==!!(id&(plus?2:8))?'B⁺':'B⁻')+'('+a+','+b+')'
   }
   for(let p of programs){
    if(JSON.stringify(p)===JSON.stringify(probe))continue;
    if(Interpreter.fold(Trace.pack(p),'s',state.table)!==Seed.normalize(expected(p)))throw Error('Prediction '+id);
    comparisons++
   }
  }
  const profiles=classes();
  if(winners.slice(0,3).some(Boolean)||!winners[3]||Object.values(profiles).map(g=>g.length).sort((a,b)=>a-b).join()!=='4,4,4,4,16')throw Error('Separation count');
  return {probe:Trace.apply(probe,'X'),identified:32,counts,winners,comparisons,profiles}
 }
 return Object.freeze({probe,recover,predict,classes,check});
})();

// Explicitly chosen models of the symbolic laws, linear observations, and graph states.
const Models=(()=>{
 const bits=(x,n=4)=>x.toString(2).padStart(n,'0');
 const parity=x=>[...bits(x)].reduce((a,b)=>a^Number(b),0);
 function model(mask){
  const plus=(x,y)=>(mask>>(2*x+y))&1;
  const minus=(x,y)=>1-plus(1-x,1-y);
  const path=b=>{const a=[b];for(let k=0;k<6;k++)a.push(plus(a[k],1-a[k]));return a};
  return {plus,minus,path,map:[plus(0,1),plus(1,0)]}
 }
 function access(rows,x){
  const span=new Map([[0,[]]]);
  rows.forEach((r,i)=>{for(const [key,v] of [...span])if(!span.has(key^r))span.set(key^r,[...v,i+1])});
  const read=z=>rows.map(y=>parity(z&y)).join('');
  const fibre=Array.from({length:16},(_,i)=>i).filter(z=>read(z)===read(x));
  return {fibre,observed:read(x),witness:span.get(15),rank:Math.log2(span.size)}
 }
 const cuts=['ABCD','ACBD','ADBC'],edges=['AB','AC','AD','BC','BD','CD'];
 function graph(mask,cut,phase){
  const order=cuts[cut],edge=(a,b)=>mask>>edges.indexOf([order[a],order[b]].sort().join(''))&1;
  const M=[edge(0,2),edge(0,3),edge(1,2),edge(1,3)];
  const rank=(M[0]*M[3]^M[1]*M[2])?2:Number(M.some(Boolean));
  let S=Array.from({length:16},(_,i)=>{
   const on=order.split('').filter((_,j)=>i&(8>>j));
   let p=phase*parity(i);
   edges.forEach(([a,b],k)=>{if(on.includes(a)&&on.includes(b))p+=mask>>k&1});
   return (-1)**p
  });
  const t=[0,1,2,3],G=t.map(i=>t.map(j=>t.reduce((v,k)=>v+S[i*4+k]*S[j*4+k],0)));
  const checked=t.every(i=>t.every(j=>t.reduce((v,k)=>v+G[i][k]*G[k][j],0)===(16>>rank)*G[i][j]));
  return {mask,cut:order.slice(0,2)+' | '+order.slice(2),phase,rank,M,S,checked}
 }
 function check(){
  const dynamics={'00':0,'01':0,'10':0,'11':0};let tested=0,known=0;
  for(let i=0;i<16;i++){
   let {plus,minus,map}=model(i);
   for(let x of [0,1])for(let y of [0,1]){
    if(1-plus(x,y)!==minus(1-x,1-y)||1-minus(x,y)!==plus(1-x,1-y))throw Error('Dual law');
   }
   dynamics[map.join('')]++;
  }
  if(!Object.values(dynamics).every(n=>n===4))throw Error('Dynamics count');
  for(let h=0;h<=3;h++)for(let i=0;i<16**h;i++){
   const rows=Array.from({length:h},(_,j)=>i>>(4*j)&15),r=access(rows,0),groups=new Map();
   for(let x=0;x<16;x++){
    const v=bits(x),out=rows.map(row=>[...bits(row)].reduce((z,b,k)=>z+Number(b)*Number(v[k]),0)%2).join('');
    if(!groups.has(out))groups.set(out,[0,0]);
    groups.get(out)[[...v].filter(b=>b==='1').length%2]++;
   }
   if(groups.size!==2**r.rank)throw Error('Rank');
   for(let [a,b] of groups.values())if(r.witness?a*b!==0:a!==b)throw Error('Access map '+i);
   if(r.witness){if(r.witness.reduce((s,j)=>s^rows[j-1],0)!==15)throw Error('Witness');known++}tested++;
  }
  if(tested!==4369||known!==1523)throw Error('Access count');
  const spectra=[];
  for(let mask=0;mask<64;mask++)for(let c=0;c<3;c++)for(let phase of [0,1]){
   const g=graph(mask,c,phase);
   if(!g.checked)throw Error('Graph spectrum '+mask);
   spectra.push([mask,g.cut,phase,g.rank]);
  }
  return {dynamics,access:{tested,known,balanced:tested-known},columns:['mask','cut','linear phase','entropy in bits'],spectra}
 }
 return Object.freeze({model,access,graph,check,parity,bits,cuts,edges});
})();

// Standalone finite checks. The same functions drive the browser and Node runs.
function graphData(b){
 const edges=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],d=[0,99,99,99];
 for(let k=0;k<3;k++) edges.forEach(([u,v],i)=>{if(b[i]){d[u]=Math.min(d[u],d[v]+1);d[v]=Math.min(d[v],d[u]+1)}});
 const rank=new Set([0,2*b[1]+b[2],2*b[3]+b[4]]).size-1;
 return {d,rank};
}
function reproduce(){
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const stages=Seed.run(10).map(t=>{
  let leaves=t.E.split('s').length-1;
  check(t.equal && leaves===2**t.k && t.nodes===2*t.k+1,'Stage '+t.k);
  let polarity=Array.from(t.E.matchAll(/R\(s\)|s/g),m=>m[0]==='s'?0:1);
  check(polarity.every((v,i)=>v===(i.toString(2).split('1').length-1)%2),'Address parity at '+t.k);
  return {stage:t.k,leaves,bundles:leaves-1,distinctNodes:t.nodes};
 });
 let raw=['s'],counts=[1];
 for(let n=1;n<=3;n++){
  const p=raw;raw=['s',...p.map(x=>'R('+x+')')];
  for(const op of ['B+','B-'])for(const x of p)for(const y of p)raw.push(op+'('+x+','+y+')');
  counts.push(new Set(raw.map(x=>Seed.normalize(x))).size);
 }
 check(raw.length===2776 && counts.join()==='1,4,34,2314' && Seed.branch(3).every((x,i)=>x.total===counts[i]),'Term enumeration');
 for(const x of raw){
  const n=Seed.normalize(x);
  for(const c of ['intersection','union'])for(const b of [0,1])
   check(Seed.read(x,c,b)===Seed.read(n,c,b),'Reading '+x);
 }
 const graphs=[],distribution=[0,0,0],edges=['AB','AC','AD','BC','BD','CD'];
 for(let mask=0;mask<64;mask++){
  const b=edges.map((_,i)=>(mask>>i)&1),{d,rank}=graphData(b);
  // Construct all 16 signed amplitudes directly in AB|CD order.
  const s=Array.from({length:16},(_,i)=>{
   const [A,B,C,D]=i.toString(2).padStart(4,'0').split('').map(Number);
   return (-1)**(A*B*b[0]+A*C*b[1]+A*D*b[2]+B*C*b[3]+B*D*b[4]+C*D*b[5]);
  });
  // G = 16 times the reduced density matrix. Check the full flat spectrum.
  const G=Array.from({length:4},(_,i)=>[0,1,2,3].map(j=>[0,1,2,3].reduce((v,k)=>v+s[4*i+k]*s[4*j+k],0)));
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)
   check(G[i].reduce((v,a,k)=>v+a*G[k][j],0)===(16/2**rank)*G[i][j],'Spectrum at graph '+mask);
  // Independent breadth-first distances.
  let dist=[0,null,null,null],q=[0];
  for(const v of q)edges.forEach((edge,i)=>{const x='ABCD'[v];if(b[i]&&edge.includes(x)){const u='ABCD'.indexOf(edge.replace(x,''));if(dist[u]===null){dist[u]=dist[v]+1;q.push(u)}}});
  check(dist.every((v,i)=>(v??99)===d[i]),'Distance at '+mask);
  distribution[rank]++;graphs.push({mask,edges:edges.filter((_,i)=>b[i]),stepsFromA:dist,entropyBits:rank});
 }
 check(distribution.join()==='4,36,24','Entropy totals');
 check(graphs.filter(g=>!g.stepsFromA.includes(null)).length===38,'Connected graphs');
 return {edition:'1.4',models:Models.check(),selfTrace:Trace.check(),interpreter:Interpreter.check(),recognition:Recognition.check(),stages,rawTerms:raw.length,normalForms:counts,readingChecks:4*raw.length,cut:'AB | CD',order:edges,countsByEntropy:distribution,connected:38,graphs};
}
if(typeof module!=='undefined' && module.exports)module.exports={graphData,reproduce,Trace,Interpreter,Recognition,Models};
if(typeof require==='function' && typeof module!=='undefined' && require.main===module)console.log(JSON.stringify(reproduce(),null,2));
