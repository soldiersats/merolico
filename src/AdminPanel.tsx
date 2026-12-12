import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { supabase } from "./lib/supabase";
import { X, Search, Shield, Users, Flag, History, Ban, Unlock, RefreshCw } from "lucide-react";

type AdminUser = { id:string; email:string|null; username:string|null; full_name:string|null; created_at:string; banned_until:string|null };
type Report = { id:string; reason:string; details:string|null; status:string; created_at:string; target_user_id:string|null; target_listing_id:string|null; reporter_id:string|null; reporter:any; target:any };
type Action = { id:string; action:string; reason:string; created_at:string; target_user_id:string|null; metadata:any };
type Tab = "users"|"reports"|"history";

export default function AdminPanel({ onClose }: { onClose:()=>void }) {
  const [tab,setTab]=useState<Tab>("users");
  const [query,setQuery]=useState("");
  const [users,setUsers]=useState<AdminUser[]>([]);
  const [reports,setReports]=useState<Report[]>([]);
  const [actions,setActions]=useState<Action[]>([]);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const invoke=useCallback(async (body:any)=> {
    const {data,error}=await supabase.functions.invoke("moderation-admin",body?{body}:{});
    if(error) throw new Error(data?.error||error.message);
    if(data?.error) throw new Error(data.error);
    return data;
  },[]);
  const load=useCallback(async()=>{
    setBusy(true);setMessage("");
    try {
      if(tab==="users"){const {data,error}=await supabase.functions.invoke("moderation-admin?mode=users&q="+encodeURIComponent(query),{method:"GET"});if(error)throw new Error(data?.error||error.message);setUsers(data?.users||[]);}
      if(tab==="reports"){const {data,error}=await supabase.functions.invoke("moderation-admin?mode=reports",{method:"GET"});if(error)throw new Error(data?.error||error.message);setReports(data?.reports||[]);}
      if(tab==="history"){const {data,error}=await supabase.functions.invoke("moderation-admin?mode=actions",{method:"GET"});if(error)throw new Error(data?.error||error.message);setActions(data?.actions||[]);}
    } catch(e){setMessage(e instanceof Error?e.message:"No se pudo cargar el panel.");}
    finally{setBusy(false);}
  },[tab,query]);
  useEffect(()=>{void load();},[load]);
  async function moderate(user:AdminUser,action:"ban"|"unban"){
    const reason=window.prompt(action==="ban"?"Motivo del bloqueo:":"Motivo del desbloqueo:");
    if(!reason||reason.trim().length<3)return;
    setBusy(true);setMessage("");
    try{const data=await invoke({action,target_user_id:user.id,username:user.username,reason});setMessage(data.message||"Acción realizada.");await load();}
    catch(e){setMessage(e instanceof Error?e.message:"No se pudo completar la acción.");}
    finally{setBusy(false);}
  }
  async function updateReport(report:Report,status:string){
    const reason=window.prompt("Motivo o nota interna (mínimo 3 caracteres):");
    if(!reason||reason.trim().length<3)return;
    setBusy(true);
    try{await invoke({action:"report_status",report_id:report.id,status,reason});setMessage("Denuncia actualizada.");await load();}
    catch(e){setMessage(e instanceof Error?e.message:"No se pudo actualizar.");}
    finally{setBusy(false);}
  }
  const panel:CSSProperties={position:"fixed",inset:0,zIndex:1000,background:"#f6f7fb",color:"#182033",overflowY:"auto",padding:"18px"};
  const wrap:React.CSSProperties={maxWidth:1050,margin:"0 auto"};
  const btn:React.CSSProperties={border:"1px solid #d9deea",background:"#fff",borderRadius:10,padding:"9px 12px",cursor:"pointer",display:"inline-flex",alignItems:"center",gap:7,color:"#25304a"};
  const card:React.CSSProperties={background:"#fff",border:"1px solid #e4e8f0",borderRadius:14,padding:14,marginTop:10};
  const small:React.CSSProperties={fontSize:12,color:"#667085",overflowWrap:"anywhere"};
  return <div style={panel}><div style={wrap}>
    <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}>
      <div><div style={{fontSize:12,letterSpacing:2,color:"#64748b",fontWeight:700}}>MEROLICO · CONTROL PRIVADO</div><h1 style={{fontSize:26,margin:"5px 0"}}><Shield size={23} style={{verticalAlign:"-4px"}}/> Administración</h1><div style={small}>Solo administradores autorizados pueden consultar estos datos.</div></div>
      <button style={btn} onClick={onClose}><X size={17}/> Cerrar</button>
    </header>
    <nav style={{display:"flex",gap:8,flexWrap:"wrap",margin:"18px 0"}}>
      <button style={{...btn,background:tab==="users"?"#e9edff":"#fff"}} onClick={()=>setTab("users")}><Users size={16}/> Cuentas</button>
      <button style={{...btn,background:tab==="reports"?"#e9edff":"#fff"}} onClick={()=>setTab("reports")}><Flag size={16}/> Denuncias</button>
      <button style={{...btn,background:tab==="history"?"#e9edff":"#fff"}} onClick={()=>setTab("history")}><History size={16}/> Historial</button>
      <button style={{...btn,marginLeft:"auto"}} onClick={()=>void load()} disabled={busy}><RefreshCw size={15}/> Actualizar</button>
    </nav>
    {tab==="users"&&<><div style={{display:"flex",gap:8}}><div style={{...btn,flex:1}}><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&void load()} placeholder="Buscar correo, username o ID" style={{border:0,outline:0,width:"100%",minWidth:0}}/></div><button style={btn} onClick={()=>void load()}>Buscar</button></div>
      {users.map(u=><article style={card} key={u.id}><div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><div><b>{u.full_name||"Usuario"}</b> <span style={{color:"#5363b5"}}>@{u.username||"sin_usuario"}</span><div>{u.email||"Sin correo"}</div><div style={small}>ID: {u.id} · Alta: {new Date(u.created_at).toLocaleDateString("es")}</div>{u.banned_until&&<div style={{color:"#b42318",fontSize:12,fontWeight:700}}>Bloqueada hasta {new Date(u.banned_until).toLocaleString("es")}</div>}</div><button style={btn} disabled={busy} onClick={()=>void moderate(u,u.banned_until?"unban":"ban")}>{u.banned_until?<><Unlock size={15}/> Desbloquear</>:<><Ban size={15}/> Bloquear</>}</button></div></article>)}
      {!busy&&users.length===0&&<div style={card}>No hay cuentas que coincidan con la búsqueda.</div>}
    </>}
    {tab==="reports"&&reports.map(r=><article style={card} key={r.id}><div style={{display:"flex",justifyContent:"space-between",gap:8,flexWrap:"wrap"}}><b>{r.reason}</b><b style={{fontSize:12,color:r.status==="open"?"#b54708":"#475467"}}>{r.status}</b></div><p style={{margin:"8px 0"}}>{r.details||"Sin detalles adicionales."}</p><div style={small}>Denunciante: {r.reporter?.email||r.reporter_id||"Cuenta eliminada"}</div><div style={small}>Denunciado: {r.target?.email||r.target?.username||r.target_user_id||"Publicación"}</div><div style={small}>{new Date(r.created_at).toLocaleString("es")} · Ref. {r.id}</div><div style={{display:"flex",gap:7,flexWrap:"wrap",marginTop:10}}>{["reviewing","resolved","dismissed"].map(s=><button key={s} style={btn} disabled={busy||r.status===s} onClick={()=>void updateReport(r,s)}>{s==="reviewing"?"En revisión":s==="resolved"?"Resolver":"Descartar"}</button>)}</div></article>)}
    {tab==="history"&&actions.map(a=><article style={card} key={a.id}><b>{a.action==="ban"?"Bloqueo":a.action==="unban"?"Desbloqueo":"Cambio de denuncia"}</b><div>{a.reason}</div><div style={small}>Cuenta: {a.target_user_id||"—"} · {new Date(a.created_at).toLocaleString("es")}</div></article>)}
    {message&&<div style={{...card,borderColor:"#b8c4f0"}}>{message}</div>}
    {busy&&<div style={{padding:16,textAlign:"center"}}>Cargando…</div>}
  </div></div>;
}
