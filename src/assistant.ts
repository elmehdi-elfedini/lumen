type Intent=
 |{type:'note'|'error';text:string}
 |{type:'focus';minutes:number}
 |{type:'notes'|'help'|'skills'}
export function parse(input:string):Intent{
 const q=input.trim().replace(/^(?:please|can you|could you|peux-tu)\s+/i,'')
 if(/^(?:help|aide|what can you do)\??$/i.test(q))return {type:'help'}
 if(/^(?:notes|my notes|open notes|mes notes)$/i.test(q))return {type:'notes'}
 const focus=/^(?:start\s+)?focus(?:\s+(?:for|pendant))?\s+(\d+)\s*(?:min(?:ute)?s?|m)?$/i.exec(q)
 if(focus)return +focus[1]>0&&+focus[1]<=180?{type:'focus',minutes:+focus[1]}:{type:'error',text:'Choose between 1 and 180 minutes.'}
 const note=/^(?:note|take a note|remember|save a note|mémorise)[:\s]+(.+)$/i.exec(q)
 if(note)return {type:'note',text:note[1]}
 return {type:'skills'}
}

// Undefined keeps the catalog closed. An empty array is an open, empty search.
export function skillList<T extends {name:string;description:string}>(query:string,skills:T[]){
 const command=/^\/skills(?:\s+(.+))?$/i.exec(query.trim())
 if(!command)return undefined
 const filter=command[1]?.toLowerCase()
 return filter?skills.filter(s=>(s.name+' '+s.description).toLowerCase().includes(filter)):skills
}
