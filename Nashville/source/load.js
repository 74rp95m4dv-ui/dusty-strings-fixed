// Classic scripts keep the portable file edition working without a server.
export function loadData(file){
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src=file+'.js'
    script.onload=()=>{script.remove();resolve()}
    script.onerror=()=>{script.remove();reject(new Error('Missing city data '+file))}
    document.head.append(script)
  })
}
export async function inflate(text){
  const raw=Uint8Array.from(atob(text),c=>c.charCodeAt(0))
  return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
