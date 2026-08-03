
import React from "react";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const nav = useNavigate();
  return (
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24,position:"relative",overflow:"hidden"}}>
      <div style={{position:"fixed",top:"20%",left:"15%",width:400,height:400,borderRadius:"50%",background:"radial-gradient(circle,rgba(124,77,255,.12) 0%,transparent 70%)",pointerEvents:"none"}}/>
      <div style={{position:"fixed",bottom:"20%",right:"10%",width:300,height:300,borderRadius:"50%",background:"radial-gradient(circle,rgba(0,229,255,.07) 0%,transparent 70%)",pointerEvents:"none"}}/>

      {/* Header */}
      <div style={{position:"absolute",top:0,left:0,right:0,padding:"14px 28px",background:"rgba(4,4,14,.85)",borderBottom:"1px solid var(--border)",backdropFilter:"blur(8px)",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:32,height:32,borderRadius:8,background:"linear-gradient(135deg,var(--purple),var(--cyan))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>⌨</div>
          <span style={{fontFamily:"var(--display)",fontSize:14,fontWeight:700,color:"var(--purple-l)",letterSpacing:2}}>CODE CREST</span>
        </div>
        <span style={{fontSize:11,color:"var(--t3)",fontFamily:"var(--mono)"}}>CYBOTIC · MITE</span>
      </div>

      {/* Main */}
      <div style={{textAlign:"center",maxWidth:520,position:"relative",zIndex:1}}>
        {/* Badge */}
        <div style={{display:"inline-flex",alignItems:"center",gap:6,background:"var(--cyan-d)",border:"1px solid rgba(0,229,255,.2)",borderRadius:20,padding:"5px 14px",marginBottom:28}}>
          <span style={{width:6,height:6,borderRadius:"50%",background:"var(--cyan)",boxShadow:"0 0 8px var(--cyan)",display:"inline-block"}}/>
          <span style={{fontSize:11,fontWeight:700,letterSpacing:2}}>
            <span style={{color:"var(--t3)"}}>BID · BUILD · </span>
            <span style={{color:"var(--cyan)",textShadow:"0 0 12px var(--cyan-g)"}}>BREAK</span>
          </span>
        </div>

        {/* Title */}
        <h1 style={{fontFamily:"var(--display)",fontSize:64,fontWeight:900,lineHeight:1,letterSpacing:"-1px",background:"linear-gradient(135deg,#fff 0%,var(--purple-l) 50%,var(--cyan) 100%)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",marginBottom:8}}>
          CODE<br/>CREST
        </h1>

        <p style={{color:"var(--t3)",fontSize:13,fontFamily:"var(--mono)",letterSpacing:2,marginBottom:44}}>organised by CYBOTIC</p>

        {/* Cards */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          {[
            {icon:"⌨",title:"PARTICIPANT",desc:"Enter your session ID and solve the challenge",onClick:()=>nav("/compete"),accent:"purple"},
            {icon:"🛠",title:"ADMIN",desc:"Manage questions, sessions and settings",onClick:()=>nav("/admin/login"),accent:"cyan"},
          ].map(c=>(
            <button key={c.title} onClick={c.onClick} style={{
              padding:"28px 20px",borderRadius:"var(--r-lg)",textAlign:"left",fontFamily:"var(--sans)",
              border:`1px solid ${c.accent==="purple"?"rgba(124,77,255,.3)":"rgba(0,229,255,.2)"}`,
              background:c.accent==="purple"?"rgba(124,77,255,.07)":"rgba(0,229,255,.04)",
              color:"var(--t1)",cursor:"pointer",transition:"all .2s",position:"relative",overflow:"hidden",
            }}
              onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow=c.accent==="purple"?"0 12px 40px rgba(124,77,255,.25)":"0 12px 40px rgba(0,229,255,.15)";}}
              onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow="";}}>
              <div style={{fontSize:28,marginBottom:14}}>{c.icon}</div>
              <p style={{fontFamily:"var(--display)",fontSize:13,fontWeight:700,letterSpacing:1,color:c.accent==="purple"?"var(--purple-l)":"var(--cyan)",marginBottom:6}}>{c.title}</p>
              <p style={{fontSize:13,color:"var(--t3)",lineHeight:1.5}}>{c.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
