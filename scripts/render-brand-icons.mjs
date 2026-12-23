import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';

const [source,dest='public/icons']=process.argv.slice(2);
if(!source)throw Error('Pass the supplied VGenToolNya logo SVG by path.');
const bytes=await fs.readFile(source);
assert(bytes.length>0&&bytes.length<=16_384);
const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
// Accept only the delivered square outline. Rebuild its minimal SVG document
// from the unchanged vector geometry so no metadata or source file ships.
const match=/^\s*<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="1080" height="1080" viewBox="0 0 1080 1080">\s*<title>Logo cutout on VGen green<\/title>\s*<path fill="#B8FF26" fill-rule="evenodd" d="([MACZ0-9.,\s-]+)"\s*\/>\s*<\/svg>\s*$/u.exec(text);
assert.ok(match,'Expected the original square green cutout asset.');
const vector='<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080"><path fill="#B8FF26" fill-rule="evenodd" d="'+match[1].trim().replace(/\s+/g,' ')+'"/></svg>';
const data='data:image/svg+xml;base64,'+Buffer.from(vector).toString('base64');
await fs.mkdir(dest,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath()});
const proof={sourceBytes:bytes.length,sourceSha256:createHash('sha256').update(bytes).digest('hex'),icons:[]};
try{
 const page=await browser.newPage({viewport:{width:128,height:128},deviceScaleFactor:1});
 await page.route(/^https?:/,r=>r.abort());
 await page.setContent('<style>html,body{margin:0;background:transparent}img{display:block;width:100vw;height:100vh}</style><img alt="">');
 await page.locator('img').evaluate(async (image,source)=>{image.src=source;await image.decode()},data);
 for(const size of [16,32,48,128]){
  await page.setViewportSize({width:size,height:size});
  const pixels=await page.locator('img').evaluate((img,size)=>{
   const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
   const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,size,size);
   const data=ctx.getImageData(0,0,size,size).data;
   let clear=0,solid=0,colored=0;
   for(let i=0;i<data.length;i+=4){if(!data[i+3])clear++;if(data[i+3]===255){solid++;if(data[i]===184&&data[i+1]===255&&data[i+2]===38)colored++}}
   return {clear,solid,colored,cornerAlpha:data[3]};
  },size);
  assert.equal(pixels.cornerAlpha,0);assert.ok(pixels.clear>size*size*.20&&pixels.solid>size*size*.20);
  assert.equal(pixels.colored,pixels.solid);
  const filename='icon-'+size+'.png';
  const png=await page.screenshot({omitBackground:true,path:path.join(dest,filename)});
  assert.equal(png[25],6);assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size);
  proof.icons.push({filename,size,bytes:png.length,pixels,sha256:createHash('sha256').update(png).digest('hex')});
 }
}finally{await browser.close()}
console.log(JSON.stringify(proof,null,2));
