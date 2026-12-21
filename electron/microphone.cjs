async function requestMicrophone(preferences){
  const status=preferences.getMediaAccessStatus('microphone')
  if(status!=='not-determined')return status
  return await preferences.askForMediaAccess('microphone')?'granted':'denied'
}
module.exports={requestMicrophone}
