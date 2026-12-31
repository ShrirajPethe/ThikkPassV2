// V3 standalone reminder. A copied checker can steal real passwords.
// Never inspect input fields, collect credentials or send usage data.
;(()=>{
 const script=document.currentScript
 const key='sample-reminder:'+ (script.dataset.version || 'v3')
 const every=5
 try{
  const count=(Number(localStorage.getItem(key))||0)+1
  localStorage.setItem(key,String(count%every))
  if(count%every) return
 }catch{
  // When storage is blocked, rely on the permanent warning.
  return
 }
 const toast=document.createElement('div')
 toast.id='sampleReminder'
 toast.setAttribute('role','status')
 toast.style.cssText='position:fixed;bottom:12px;right:12px;z-index:1100;width:min(370px,calc(100vw - 24px));box-sizing:border-box;background:var(--ink,#182028);color:var(--bg,#fff);padding:14px 42px 14px 16px;border-radius:12px;box-shadow:0 5px 30px #0003;font:500 14px/1.45 Inter,system-ui,sans-serif'
 toast.textContent='A copy of this page could steal what you type. Use an invented example, never a real password or a close variation.'
 const close=document.createElement('button')
 close.type='button'
 close.setAttribute('aria-label','Dismiss reminder')
 close.textContent='×'
 close.style.cssText='position:absolute;right:4px;top:4px;color:inherit;background:none;border:0;cursor:pointer;font:22px/1 system-ui;padding:9px'
 toast.append(close)
 document.body.append(toast)
 const dismiss=()=>toast.remove()
 close.onclick=dismiss
 toast.onkeydown=e=>{if(e.key==='Escape')dismiss()}
 setTimeout(dismiss,8000)
})()
