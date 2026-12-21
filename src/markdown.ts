export function parseBlocks(text:string){
 const lines=text.split(/\r?\n/)
 const blocks=[]
 for(let i=0;i<lines.length;i++){
  const line=lines[i]
  if(!line.trim())continue
  if(line.startsWith('```')){
   const code=[]
   while(++i<lines.length&&!lines[i].startsWith('```'))code.push(lines[i])
   blocks.push({kind:'code',text:code.join('\n'),index:i})
   continue
  }
  const match=line.match(/^(#{1,6}|>|[-+*] \[[ xX]\]|[-+*]|\d+\.)\s+(.*)$/)
  blocks.push({kind:match?.[1]??'paragraph',text:match?.[2]??line,index:i})
 }
 return blocks
}
export function toggleBox(text:string,index:number){
 const lines=text.split('\n')
 if(lines[index]===undefined)return text
 lines[index]=lines[index].replace(/^([-+*] \[)([ xX])\]/,(_,prefix,value)=>prefix+(value===' '?'x':' ')+']')
 return lines.join('\n')
}
