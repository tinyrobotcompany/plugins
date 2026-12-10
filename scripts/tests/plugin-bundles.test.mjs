import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {validatePackage} from '../plugin-validation.mjs';

const inventory=JSON.parse(readFileSync(new URL('./fixtures/plugin-content.json',import.meta.url),'utf8'));
const json=value=>JSON.stringify(value,null,2)+'\n';
function seal(files){
 const content={...files};delete content['provenance.json'];
 files['provenance.json']=json({sourceRepository:'tinyrobotcompany/custom-skills',sourceRepositoryId:1205062519,sourceCommit:'a'.repeat(40),contentSha256:createHash('sha256').update(json(Object.fromEntries(Object.entries(content).sort(([a],[b])=>a.localeCompare(b))))).digest('hex')});
 return files;
}
function fixture(name,version='0.2.0'){
 const manifest={name,version,description:'Complete skill bundle'};
 const files={'plugin.json':json(manifest),'README.md':'Instructions','LICENSE':'MIT'};
 for(const host of ['claude','codex'])files[`.${host}-plugin/plugin.json`]=json({...manifest,skills:'./skills/'});
 for(const path of inventory[name])files[path]='# Content';
 return seal(files);
}

for(const name of Object.keys(inventory)){
 test(`${name}: accepts the complete bundle and rejects missing or empty assets`,()=>{
  validatePackage(fixture(name));
  for(const path of inventory[name]){
   const files=fixture(name);delete files[path];
   assert.throws(()=>validatePackage(seal(files)),/Missing package input/,path);
   files[path]=' \n';
   assert.throws(()=>validatePackage(seal(files)),/Missing package input/,path);
  }
 });
}
test('rejects unknown identities and extra or unsafe paths even with a matching digest',()=>{
 const files=fixture('software-architecture');
 for(const path of ['skills/extra/SKILL.md','skills/api-design/run.sh','skills/api-design/references/../outside.md','hooks/hooks.json','../outside.md']){
  assert.throws(()=>validatePackage(seal({...files,[path]:'unexpected'})),/Unmanaged package path/);
 }
 const manifest=JSON.parse(files['plugin.json']);manifest.name='unknown';files['plugin.json']=json(manifest);
 assert.throws(()=>validatePackage(seal(files)),/Unexpected plugin identity/);
});
test('native descriptions must agree with the portable manifest',()=>{
 for(const host of ['claude','codex']){
  const files=fixture('software-architecture');
  const path=`.${host}-plugin/plugin.json`,manifest=JSON.parse(files[path]);manifest.description='Different';files[path]=json(manifest);
  assert.throws(()=>validatePackage(seal(files)),/manifest mismatch/);
 }
});
test('a package cannot claim a different managed directory',()=>{
 assert.throws(()=>validatePackage(fixture('software-architecture'),'engineering-delivery'),/directory/);
});
test('Azure foundation release is complete for its scope; later releases require assurance skills',()=>{
 const files=fixture('azure-architecture-and-assurance','0.1.0');
 const additions=['azure-security-best-practices','azure-well-architected-framework','assurance-engineering'];
 for(const path of Object.keys(files))if(additions.some(skill=>path.startsWith(`skills/${skill}/`)))delete files[path];
 validatePackage(seal(files));
 for(const path of ['plugin.json','.claude-plugin/plugin.json','.codex-plugin/plugin.json']){
  const manifest=JSON.parse(files[path]);manifest.version='0.2.0';files[path]=json(manifest);
 }
 assert.throws(()=>validatePackage(seal(files)),/Missing package input/);
});
test('Engineering Delivery adds clean-code and TDD at 0.2.0, not in the foundation release',()=>{
 const files=fixture('engineering-delivery','0.1.0');
 for(const path of Object.keys(files))if(['clean-code','test-driven-development'].some(skill=>path.startsWith(`skills/${skill}/`)))delete files[path];
 validatePackage(seal(files));
 for(const path of ['plugin.json','.claude-plugin/plugin.json','.codex-plugin/plugin.json']){
  const manifest=JSON.parse(files[path]);manifest.version='0.2.0';files[path]=json(manifest);
 }
 assert.throws(()=>validatePackage(seal(files)),/Missing package input/);
});
