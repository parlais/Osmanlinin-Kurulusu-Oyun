// Gömülü GLB'yi yerel açıcıdan sonra Khronos doğrulayıcıyla denetle.
const fs=require('node:fs'),validator=require('gltf-validator');
const bytes=fs.readFileSync(0);
validator.validateBytes(new Uint8Array(bytes.buffer,bytes.byteOffset,bytes.byteLength),{maxIssues:60}).then(x=>{
 const {numErrors,numWarnings,numInfos,messages}=x.issues;
 console.log(JSON.stringify({numErrors,numWarnings,numInfos,issues:messages.filter(m=>m.severity<=1).slice(0,6)}));
 if(numErrors||numWarnings)process.exitCode=1
}).catch(e=>{console.error(e.message);process.exit(1)});
