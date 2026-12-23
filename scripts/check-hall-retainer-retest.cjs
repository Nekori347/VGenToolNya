const fs=require('fs'),path=require('path'),base='../../evidence/20261222-native-extension-memory',dest=path.resolve('evidence'),src=fs.readFileSync(base+'/retainer-candidate.cjs','utf8');
for(const arm of ['candidate','single']){
const dir=arm==='candidate'?path.resolve('.output/chrome-mv3'):path.resolve(base+'/candidate-attribute-release');
let s=src.replace("require('./settings-sanitized.json')","require("+JSON.stringify(path.resolve(base,'settings-sanitized.json'))+")").replace("out=__dirname","out="+JSON.stringify(dest)).replace("path.join(out,'candidate-attribute-release')",JSON.stringify(dir)).replace("'retainer-candidate-'+mode+'.json'","'retainer-"+arm+"-rerun-'+mode+'.json'").replaceAll('timeout:12000','timeout:35000').replaceAll("path.join(out,'retainer-'+mode+'.json')","path.join(out,'retainer-"+arm+"-rerun-'+mode+'.json')");
if(!s.includes("retainer-"+arm+"-rerun-")) throw Error('No output suffix matched');fs.writeFileSync(dest+'/run-'+arm+'-retainer.cjs',s);
}