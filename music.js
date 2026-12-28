// A single player survives camera jumps and keeps the user's pause preference.
export function music(icon){
 const audio=document.getElementById('soundtrack')
 const toggle=document.getElementById('music')
 const volume=document.getElementById('volume')
 const amount=document.getElementById('volumeValue')
 const status=document.getElementById('musicStatus')
 let enabled=true,started=false,failed=false
 try{
  enabled=localStorage.getItem('simrol-music')!=='off'
  const saved=localStorage.getItem('simrol-volume')
  if(saved!==null&&Number(saved)>=0&&Number(saved)<=100)volume.value=saved
 }catch{}
 function remember(name,value){
  try{localStorage.setItem('simrol-'+name,value)}catch{}
 }
 function reflect(){
  const playing=!audio.paused&&!failed
  toggle.setAttribute('aria-pressed',String(playing))
  toggle.title=failed?'Retry background music (B)':playing?'Pause background music (B)':'Play background music (B)'
  toggle.innerHTML=icon(playing?'musicOn':'musicOff')
  status.textContent=failed?'Music unavailable. Press B to retry.':''
  status.hidden=!failed
 }
 function setVolume(){
  audio.volume=Number(volume.value)/100
  amount.textContent=volume.value+'%'
 }
 function play(){
  if(document.hidden||!enabled)return
  started=true
  if(failed){failed=false;audio.load()}
  audio.play().catch(error=>{
   if(error.name==='AbortError')return
   failed=error.name!=='NotAllowedError'
   if(!failed)started=false
   reflect()
  })
 }
 function explore(){
  if(!started&&enabled)play()
 }
 toggle.onclick=()=>{
  enabled=audio.paused||failed
  remember('music',enabled?'on':'off')
  if(enabled){
   if(!Number(volume.value)){
    volume.value=35;setVolume();remember('volume',volume.value)
   }
   play()
  }else audio.pause()
  reflect()
 }
 volume.oninput=()=>{
  setVolume();remember('volume',volume.value)
  if(audio.volume===0){enabled=false;audio.pause();remember('music','off')}
  else if(audio.paused){enabled=true;remember('music','on');play()}
 }
 audio.addEventListener('playing',reflect)
 audio.addEventListener('pause',reflect)
 audio.addEventListener('error',()=>{failed=true;reflect()})
 // Play only after a deliberate interaction. Touch activates media on release.
 const view=document.getElementById('view')
 view.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')explore()})
 view.addEventListener('pointerup',explore)
 document.addEventListener('click',e=>{
  if(e.target.closest('#tour,#prev,#next,#home,#walk,#fly,#list button,#bigmap,#up,#lower'))explore()
 })
 document.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]')||e.target===volume)return
  if(e.code==='KeyB')toggle.click()
  else if(/^(Key[WASDQE]|Arrow.*)$/.test(e.code))explore()
 })
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)audio.pause()
  else if(started&&enabled&&!failed)play()
 })
 setVolume();reflect()
}
