import {useEffect,useState} from 'react';
export default function InstagramOwnerPublish({url,title}:{url:string;title:string}){
 const [enabled,setEnabled]=useState(false);
 const [caption,setCaption]=useState(title);
 const [state,setState]=useState('');
 const [busy,setBusy]=useState(false);
 const [link,setLink]=useState('');
 const filename=url.split('?')[0].split('/').pop()||'';
 useEffect(()=>{let active=true;fetch('/api/instagram/owner/status',{credentials:'include'}).then(r=>r.json()).then(d=>{if(active)setEnabled(d.enabled===true)}).catch(()=>{});return()=>{active=false};},[]);
 if(!enabled||!/^job_[a-zA-Z0-9_-]+_clip_\d+\.mp4$/.test(filename))return null;
 async function send(finish:boolean){
  if(busy||!window.confirm(finish?'¿Publicar este Reel en @jonycliprd ahora?':'¿Preparar este clip autorizado para Instagram?'))return;
  setBusy(true);
  try{
   const r=await fetch('/api/instagram/owner/'+(finish?'finish':'publish'),{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({filename,caption,confirm:true})});
   const d=await r.json();
   if(!r.ok)throw Error(d.error||'No se pudo confirmar la operación');
   setState(d.state);if(d.permalink&&/^https:\/\/(www\.)?instagram\.com\//.test(d.permalink))setLink(d.permalink);
  }catch(e){setState('Revisar: '+(e instanceof Error?e.message:'Error'));}finally{setBusy(false);}
 }
 return <div className="space-y-2 rounded-xl border border-fuchsia-400/30 p-3">
 <label className="text-xs font-bold">Instagram · @jonycliprd</label>
 <textarea className="w-full rounded bg-black/30 p-2 text-xs" maxLength={2200} value={caption} disabled={!!state||busy} onChange={e=>setCaption(e.target.value)}/>
 <button className="w-full rounded-xl bg-fuchsia-700 p-2 text-xs font-bold disabled:opacity-50" disabled={busy||state==='published'||state.startsWith('Revisar')||state==='ERROR'||state==='EXPIRED'} onClick={()=>send(!!state)}>{busy?'Procesando…':state==='published'?'Publicado':state?'Comprobar y publicar Reel':'Preparar Reel de Instagram'}</button>
 {state&&<p className="text-xs" role="status">{state}</p>}
 {link&&<a href={link} target="_blank" rel="noreferrer" className="text-xs underline">Ver Reel publicado</a>}
 </div>;
}
