// get.mjs <file> <outdir> <ext> ids... : one file per live map, one after another; skips what is there
import {execFileSync} from 'node:child_process';import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const A=['-s','--fail-with-body','--max-time','90','--retry','4','--retry-delay','5','--retry-all-errors','-H','Authorization: Bearer proxy-injected','-A','weski-build'];
const c=u=>execFileSync('curl',[...A,u],{maxBuffer:1<<29});
const acc=process.env.CLOUDFLARE_ACCOUNT_ID||JSON.parse(c('https://api.cloudflare.com/client/v4/accounts')).result[0].id;
const U=`https://api.cloudflare.com/client/v4/accounts/${acc}/r2/buckets/${JSON.parse(readFileSync(new URL('../../../public/data/r2.json',import.meta.url))).bucket}/objects`;
const [f,out,ext,list]=process.argv.slice(2);let n=0,bad=[];
for(const id of readFileSync(list,'utf8').split('\n').filter(Boolean)){const o=`${out}/${id}.${ext}`;if(existsSync(o))continue;try{writeFileSync(o,c(`${U}/data/${id}/${f}`));n++}catch(e){bad.push(id)}}
console.log('got',n,'failed',bad.join(' '));
