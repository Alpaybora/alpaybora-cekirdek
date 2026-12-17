'use strict';
const policy=require('../yerli.json').ios;
function script(src){
 return src.replace(/^XCODE, SDK = .* # yerli.json$/m,
  'XCODE, SDK = '+policy.enAzXcode+', '+policy.enAzSdk+'  # yerli.json');
}
// Yalnız bilinen oyun şablonu. İmza, sırlar ve gönderim adımları oyunda kalır.
function update(src){
 const pre=/^      - name: Xcode ve SDK denetimi\r?\n(?:^        [^\n]*\n)+/m;
 if(!pre.test(src)||!/^    runs-on: \S+/m.test(src))throw Error('iOS şablonu tanınmadı');
 const command='python3 "$GITHUB_WORKSPACE/tools/ios-sdk.py"';
 let s=src.replace(/^    runs-on: .+$/m,'    runs-on: '+policy.kosucu)
  .replace(pre,'      - name: Xcode ve SDK denetimi\n        run: '+command+' --active\n');
 const lines=s.split('\n'),result=[];
 let count=0,checked='';
 for(let i=0;i<lines.length;i++){
  let line=lines[i];
  if(/^          xcodebuild -exportArchive /.test(line)){
   if(!checked || !line.includes('-archivePath '+checked+' '))throw Error('Denetlenmeyen iOS arşivi');
  }
  if(!/^          xcodebuild -(project|workspace) /.test(line)){result.push(line);continue}
  const cmd=[line];
  while(/\\\s*$/.test(cmd.at(-1))&&i+1<lines.length)cmd.push(lines[++i]);
  const flat=cmd.join(' ');
  const match=flat.match(/-archivePath ((?:\$RUNNER_TEMP\/|build\/)[\w.-]+\.xcarchive)(?=\s)/);
  if(!match||! /\sarchive(?:\s*\| tail -\d+)?\s*$/.test(flat))throw Error('Arşiv komutu tanınmadı');
  checked=match[1];count++;
  const guard='          '+command+' --archive "'+checked+'" || exit 1';
  if(result.at(-1)!=='          set -eo pipefail')result.push('          set -eo pipefail');
  result.push(...cmd,guard);
  if(lines[i+1]===guard)i++;
 }
 if(!count||result.join('\n').indexOf(command+' --active')>result.join('\n').indexOf('xcodebuild -'))throw Error('iOS denetim sırası geçersiz');
 return result.join('\n');
}
module.exports={update,script};
