const {contextBridge,ipcRenderer}=require('electron')
const call=channel=>(...args)=>ipcRenderer.invoke(channel,...args)
const listen=channel=>handler=>{
  const listener=(_,value)=>handler(value)
  ipcRenderer.on(channel,listener)
  return ()=>ipcRenderer.removeListener(channel,listener)
}
contextBridge.exposeInMainWorld('lumen',{
  micStatus:call('mic-status'),micRequest:call('mic-request'),micSettings:call('mic-settings'),
  micNotice:call('mic-notice'),reviewMic:listen('review-mic'),enableMic:listen('enable-mic'),
  visitFinished:call('visit-finished'),roam:call('roam'),walking:listen('walking'),wash:listen('wash'),
  notesList:call('notes-list'),notesSave:call('notes-save'),notesDelete:call('notes-delete'),
  notesFolder:call('notes-folder'),notesMigrate:call('notes-migrate'),
  status:call('status'),choose:call('choose'),pin:call('pin'),hit:call('hit'),drag:call('drag'),
  find:call('find'),select:call('select'),run:call('run'),cancel:call('cancel'),
  cursor:listen('cursor'),catalog:listen('catalog'),wake:listen('wake'),log:listen('log'),exit:listen('exit')
})
