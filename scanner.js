/* Camera scanner: lazy-loaded decoder, no database or image uploads. */
let scannerLibrary;
function loadScanner(){
 if(window.ZXingBrowser)return Promise.resolve(window.ZXingBrowser);
 if(!scannerLibrary)scannerLibrary=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/umd/zxing-browser.min.js';s.onload=()=>window.ZXingBrowser?resolve(window.ZXingBrowser):reject(new Error('Decoder unavailable'));s.onerror=()=>reject(new Error('Decoder unavailable'));document.head.append(s)}).catch(e=>{scannerLibrary=null;throw e});
 return scannerLibrary;
}
function scanBarcode(onCode){
 const dialog=document.createElement('dialog');dialog.className='barcode-dialog';dialog.innerHTML='<h2>Escanear código de barras</h2><p>Apunta al código del producto.</p><video playsinline muted autoplay></video><p role="status">Preparando cámara…</p><button type="button">Cancelar</button>';document.body.append(dialog);
 const video=dialog.querySelector('video'),status=dialog.querySelector('[role=status]');let stream,controls,closed=false;
 function stop(){if(closed)return;closed=true;controls?.stop();stream?.getTracks().forEach(t=>t.stop());video.srcObject=null;dialog.close();dialog.remove();window.removeEventListener('pagehide',stop)}
 dialog.querySelector('button').onclick=stop;dialog.oncancel=e=>{e.preventDefault();stop()};window.addEventListener('pagehide',stop);dialog.showModal();
 (async()=>{try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('HTTPS');const lib=await loadScanner();if(closed)return;stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});if(closed){stream.getTracks().forEach(t=>t.stop());return}status.textContent='Buscando código…';const reader=new lib.BrowserMultiFormatReader();const c=await reader.decodeFromStream(stream,video,(result,err,ctl)=>{if(closed||!result)return;controls=ctl;const code=result.getText().trim();if(!code)return;stop();onCode(code)});if(closed)c.stop();else controls=c;}catch(e){if(closed)return;stream?.getTracks().forEach(t=>t.stop());status.textContent='No se pudo abrir el lector. Comprueba HTTPS, conexión a internet y permiso de cámara. Puedes introducir el código manualmente.'}})();
}
