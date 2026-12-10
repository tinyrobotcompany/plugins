import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {validatePackage,validateVersionChange,validateCatalogs} from '../plugin-validation.mjs';
const json=value=>JSON.stringify(value,null,2)+'\n';
function fixture(){
 const manifest={name:'security-and-compliance',version:'0.1.0',description:'Review skills'};
 const files={'plugin.json':json(manifest),'.claude-plugin/plugin.json':json({...manifest,skills:'./skills/'}),'.codex-plugin/plugin.json':json({...manifest,skills:'./skills/'}),'README.md':'Read me','LICENSE':'MIT'};
 const inventory=JSON.parse(readFileSync(new URL('./fixtures/plugin-content.json',import.meta.url),'utf8'));
 for(const path of inventory['security-and-compliance'])files[path]='# Skill content';
 const hash=createHash('sha256').update(json(Object.fromEntries(Object.entries(files).sort(([a],[b])=>a.localeCompare(b))))).digest('hex');
 return {...files,'provenance.json':json({sourceRepository:'tinyrobotcompany/custom-skills',sourceRepositoryId:1205062519,sourceCommit:'a'.repeat(40),contentSha256:hash})};
}
test('validates both host manifests, complete skills and immutable provenance',()=>{
 validatePackage(fixture());
 for(const path of ['skills/ethical-hacking/SKILL.md','.codex-plugin/plugin.json','LICENSE']){const f=fixture();delete f[path];assert.throws(()=>validatePackage(f));}
 assert.throws(()=>validatePackage({...fixture(),'README.md':'tampered'}),/digest/);
 const f=fixture();f['.codex-plugin/plugin.json']=json({name:'other',version:'0.1.0'});assert.throws(()=>validatePackage(f),/manifest/);
});
test('rejects same-version edits and downgrades but permits first publication and unchanged content',()=>{
 validateVersionChange(null,'0.1.0',true);validateVersionChange('0.1.0','0.1.0',false);validateVersionChange('0.1.0','0.2.0',true);
 for(const version of ['0.1.0','0.0.9','bad'])assert.throws(()=>validateVersionChange('0.1.0',version,true));
});
test('catalogs must expose the same local packages without traversal',()=>{
 validateCatalogs({name:'tinyrobot-plugins',plugins:[]},{name:'tinyrobot-plugins',plugins:[]},[]);
 const claude={name:'tinyrobot-plugins',plugins:[{name:'security-and-compliance',source:'./plugins/security-and-compliance'}]};
 const codex={name:'tinyrobot-plugins',plugins:[{name:'security-and-compliance',source:{source:'local',path:'./plugins/security-and-compliance'}}]};
 validateCatalogs(claude,codex,['security-and-compliance']);
 assert.throws(()=>validateCatalogs(claude,{...codex,plugins:[]},['security-and-compliance']));
 assert.throws(()=>validateCatalogs({...claude,plugins:[{name:'security-and-compliance',source:'../outside'}]},codex,['security-and-compliance']));
});

test('validates a generated marketplace on disk and rejects symbolic links',async t=>{
 const {mkdirSync,mkdtempSync,writeFileSync,rmSync,symlinkSync}=await import('node:fs');
 const {resolve,dirname,join}=await import('node:path');
 const {validateMarketplace}=await import('../plugin-validation.mjs');
 mkdirSync('.artifacts',{recursive:true});const root=mkdtempSync(resolve('.artifacts/catalog-'));t.after(()=>rmSync(root,{recursive:true,force:true}));
 const write=(path,data)=>{const full=join(root,path);mkdirSync(dirname(full),{recursive:true});writeFileSync(full,data);};
 write('.claude-plugin/marketplace.json',json({name:'tinyrobot-plugins',plugins:[{name:'security-and-compliance',source:'./plugins/security-and-compliance'}]}));
 write('.agents/plugins/marketplace.json',json({name:'tinyrobot-plugins',plugins:[{name:'security-and-compliance',source:{source:'local',path:'./plugins/security-and-compliance'}}]}));
 for(const [path,data]of Object.entries(fixture()))write('plugins/security-and-compliance/'+path,data);
 validateMarketplace(root);assert.throws(()=>validateMarketplace(root,'main'),/base SHA/);
 symlinkSync(join(root,'plugins/security-and-compliance/LICENSE'),join(root,'plugins/security-and-compliance/link'));
 assert.throws(()=>validateMarketplace(root),/symlinks/);
});
