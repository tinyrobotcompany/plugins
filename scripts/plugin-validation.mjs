import {createHash} from 'node:crypto';
import {readFileSync,readdirSync,lstatSync,existsSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const contentContract=JSON.parse(readFileSync(new URL('./plugin-content.json',import.meta.url),'utf8'));
const packageMetadata=['plugin.json','.claude-plugin/plugin.json','.codex-plugin/plugin.json','README.md','LICENSE'];
function requiredPaths(name,release){
 if(!Object.hasOwn(contentContract.bundles,name))throw Error('Unexpected plugin identity');
 let skills=contentContract.bundles[name];
 // Publish Azure in two coherent versions to keep each full PR diff below the review limit.
 // Every 0.1.x release contains the four foundation skills; 0.2.0 onward adds assurance.
 if(name==='azure-architecture-and-assurance'&&/^0\.1\./.test(release)){
  skills=skills.filter(skill=>!['azure-security-best-practices','azure-well-architected-framework','assurance-engineering'].includes(skill));
 }
 if(name==='engineering-delivery'&&/^0\.1\./.test(release))skills=skills.filter(skill=>!['clean-code','test-driven-development'].includes(skill));
 return [...packageMetadata,...skills.flatMap(skill=>contentContract.assets[skill].map(path=>`skills/${skill}/${path}`))];
}
const json=value=>JSON.stringify(value,null,2)+'\n';
const digest=files=>createHash('sha256').update(json(Object.fromEntries(Object.entries(files).sort(([a],[b])=>a.localeCompare(b))))).digest('hex');
function version(value){
 if(!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value))throw Error('Invalid plugin version');
 return value.split('.').map(Number);
}
export function validateVersionChange(previous,next,changed){
 const after=version(next);if(!previous)return;
 const before=version(previous);
 const difference=after.findIndex((part,i)=>part!==before[i]);
 if(difference>=0&&after[difference]<before[difference])throw Error('Plugin version cannot decrease');
 if(changed&&difference<0)throw Error('Changed plugin content requires a greater version');
}
export function validatePackage(files,expectedName){
 const manifest=JSON.parse(files['plugin.json']);
 if(expectedName!==undefined&&manifest.name!==expectedName)throw Error('Plugin identity does not match its directory');
 version(manifest.version);
 const required=requiredPaths(manifest.name,manifest.version);
 const allowed=new Set([...required,'provenance.json']);
 for(const path of Object.keys(files))if(!allowed.has(path))throw Error(`Unmanaged package path: ${path}`);
 for(const path of required)if(!files[path]?.trim())throw Error(`Missing package input: ${path}`);
 for(const host of ['claude','codex']){
  const native=JSON.parse(files[`.${host}-plugin/plugin.json`]);
  if(native.name!==manifest.name||native.version!==manifest.version||native.description!==manifest.description||native.skills!=='./skills/')throw Error('Native manifest mismatch');
 }
 const {['provenance.json']:raw,...content}=files;
 const provenance=JSON.parse(raw);
 if(provenance.sourceRepository!=='tinyrobotcompany/custom-skills'||provenance.sourceRepositoryId!==1205062519||!/^[a-f0-9]{40}$/.test(provenance.sourceCommit))throw Error('Invalid source provenance');
 if(provenance.contentSha256!==digest(content))throw Error('Package digest mismatch');
}
export function validateCatalogs(claude,codex,names){
 for(const [catalog,host] of [[claude,'claude'],[codex,'codex']]){
  if(catalog.name!=='tinyrobot-plugins'||!Array.isArray(catalog.plugins))throw Error('Invalid marketplace identity');
  const entries=catalog.plugins.map(entry=>entry.name).sort();
  if(JSON.stringify(entries)!==JSON.stringify([...names].sort()))throw Error('Catalog packages differ');
  for(const entry of catalog.plugins){
   if(!/^[a-z0-9-]+$/.test(entry.name))throw Error('Unsafe plugin name');
   const path=host==='claude'?entry.source:entry.source?.path;
   if(path!==`./plugins/${entry.name}`||(host==='codex'&&entry.source?.source!=='local'))throw Error('Catalog must use the managed local package');
  }
 }
}
function readFiles(directory,prefix=''){
 const files={};
 for(const entry of readdirSync(directory,{withFileTypes:true})){
  const path=join(directory,entry.name);if(lstatSync(path).isSymbolicLink())throw Error('Package symlinks are forbidden');
  if(entry.isDirectory())Object.assign(files,readFiles(path,prefix+entry.name+'/'));
  else files[prefix+entry.name]=readFileSync(path,'utf8');
 }
 return files;
}
export function validateMarketplace(root='.',baseSha){
 const names=existsSync(join(root,'plugins'))?readdirSync(join(root,'plugins')):[];
 validateCatalogs(JSON.parse(readFileSync(join(root,'.claude-plugin/marketplace.json'),'utf8')),JSON.parse(readFileSync(join(root,'.agents/plugins/marketplace.json'),'utf8')),names);
 if(baseSha&&!/^[a-f0-9]{40}$/.test(baseSha))throw Error('Invalid base SHA');
 const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
 for(const name of names){
  const files=readFiles(join(root,'plugins',name));validatePackage(files,name);
  if(!baseSha)continue;
  const paths=git('ls-tree','-r','--name-only',baseSha,'--',`plugins/${name}/`).split('\n').filter(Boolean);
  if(!paths.length)continue;
  const previous=JSON.parse(git('show',`${baseSha}:plugins/${name}/plugin.json`));
  const changed=git('diff','--name-only',baseSha,'HEAD','--',`plugins/${name}/`).split('\n').some(path=>path&&!path.endsWith('/provenance.json'));
  validateVersionChange(previous.version,JSON.parse(files['plugin.json']).version,changed);
 }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))validateMarketplace('.',process.env.BASE_SHA);
