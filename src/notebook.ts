export type Note={id:string,text:string}
export function readNotes(raw:string|null):Note[]{
 const items:unknown=JSON.parse(raw??'[]')
 if(!Array.isArray(items)||!items.every(n=>typeof n?.id==='string'&&typeof n.text==='string')){
  throw Error('Invalid notebook')
 }
 return items
}
export function updateNote(notes:Note[],entry:Note){
 return [entry,...notes.filter(n=>n.id!==entry.id)]
}
export const keystroke={time:-Infinity,count:0}
