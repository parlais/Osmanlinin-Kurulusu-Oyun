const verifier=require("gltf-validator")
const bytes=require("fs").readFileSync(0)
verifier.validateBytes(new Uint8Array(bytes),{maxIssues:0}).then(({issues})=>{
  const {numErrors,numWarnings,numInfos,numHints,messages}=issues
  const report={numErrors,numWarnings,numInfos,numHints,details:messages.filter(m=>m.severity<2).slice(0,8)}
  console.log(JSON.stringify(report))
  if(numErrors+numWarnings)process.exitCode=1
}).catch(err=>{console.error(err.message);process.exitCode=1})
