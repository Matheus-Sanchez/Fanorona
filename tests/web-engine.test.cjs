// Run with: node tests/web-engine.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require('node:path').join(__dirname,'../docs/index.html'),'utf8');
const script = html.split('<script>')[1].split('const E=Fanorona,')[0];
const E = vm.runInNewContext(script + '\nFanorona');
const start=E.initial();
assert.equal(E.count(start,1),22); assert.equal(E.count(start,2),22);
const moves=E.legal(start,1); assert.ok(moves.length&&moves.every(m=>m.captures.length));
const m=moves.find(m=>m.from===13&&m.to===22&&m.kind==='A'); assert.equal(m.captures.length,2); assert.equal(E.count(E.apply(start,m),2),20);
let b=Array(45).fill(0);b[21]=1;b[20]=2;b[23]=2;const both=E.legal(b,1).filter(m=>m.from===21&&m.to===22); assert.equal(both.length,2);assert.ok(both.some(m=>m.kind==='A')&&both.some(m=>m.kind==='W'));
b=Array(45).fill(0);b[20]=1;b[22]=2;b[3]=2;const first=E.legal(b,1).find(m=>m.from===20&&m.to===21&&m.kind==='A');const next=E.legal(E.apply(b,first),1,E.nextChain(first,null));assert.ok(next.some(m=>m.to===12&&m.captures.includes(3)));assert.ok(next.every(m=>m.from===21&&m.to!==20&&!(m.dr===0&&m.dc===1)&&m.captures.length));
assert.equal(E.legal(Array(45).fill(0),1).length,0);
let state=start,side=1;for(let i=0;i<30;i++){const t=E.choose(state,side,1,80);if(!t)break;let cur=state,chain=null;for(const move of t.path){assert.ok(E.legal(cur,side,chain).some(x=>JSON.stringify(x)===JSON.stringify(move)));cur=E.apply(cur,move);chain=E.nextChain(move,chain)}assert.ok(!chain||E.legal(cur,side,chain).length===0);assert.equal(JSON.stringify(cur),JSON.stringify(t.board));state=t.board;side=E.other(side)}
console.log('Fanorona web: testes de regras e simulação de IA passaram.');
