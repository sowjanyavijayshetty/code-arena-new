
import React,{useState,useEffect} from "react";
import {useNavigate} from "react-router-dom";
import api from "../utils/api";
import {useAdmin} from "../context/AdminContext";

const TABS=["dashboard","questions","sessions","settings"];
const TAB_LABELS={dashboard:"📊 Dashboard",questions:"📝 Questions",sessions:"👥 Sessions",settings:"⚙️ Settings"};

export default function AdminPage(){
  const {isAdmin,logout}=useAdmin(); const nav=useNavigate();
  const [tab,setTab]=useState("dashboard");
  const [data,setData]=useState(null); const [loading,setLoading]=useState(true);

  useEffect(()=>{ if(!isAdmin){nav("/admin/login");return;} fetch(); },[isAdmin]);

  /* Auto-refresh every 3 seconds so admin sees live state */
  useEffect(()=>{
    if(!isAdmin) return;
    const t=setInterval(fetch,3000);
    return ()=>clearInterval(t);
  },[isAdmin]);

  async function fetch(){
    try{ const r=await api.get("/admin/dashboard"); setData(r.data); }
    catch{ nav("/admin/login"); }
    finally{ setLoading(false); }
  }

  if(!isAdmin) return null;
  if(loading&&!data) return(
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{textAlign:"center"}}>
        <div style={{width:48,height:48,border:"2px solid var(--purple)",borderTopColor:"var(--cyan)",borderRadius:"50%",animation:"spin 1s linear infinite",margin:"0 auto 16px"}}/>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <p style={{color:"var(--t3)",fontFamily:"var(--mono)",fontSize:12}}>LOADING...</p>
      </div>
    </div>
  );

  return(
    <div style={{minHeight:"100vh",background:"var(--bg0)",display:"flex",flexDirection:"column"}}>
      <div style={{background:"rgba(7,7,26,.95)",borderBottom:"1px solid var(--border)",padding:"0 24px",display:"flex",alignItems:"center",justifyContent:"space-between",backdropFilter:"blur(8px)",position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center"}}>
          <span style={{fontFamily:"var(--display)",fontSize:12,fontWeight:700,letterSpacing:2,color:"var(--purple-l)",padding:"16px 0",marginRight:24}}>CODE CREST · ADMIN</span>
          {TABS.map(t=>(
            <button key={t} onClick={()=>setTab(t)} style={{padding:"16px 18px",background:"none",border:"none",cursor:"pointer",fontSize:13,fontFamily:"var(--sans)",color:tab===t?"var(--cyan)":"var(--t3)",borderBottom:`2px solid ${tab===t?"var(--cyan)":"transparent"}`,transition:"all .15s"}}>{TAB_LABELS[t]}</button>
          ))}
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <span style={{fontSize:11,color:"var(--t3)",fontFamily:"var(--mono)"}}>auto-refresh ●</span>
          <button className="btn" onClick={fetch} style={{fontSize:12}}>↻ Refresh</button>
          <button className="btn danger" onClick={()=>{logout();nav("/");}} style={{fontSize:12}}>Logout</button>
        </div>
      </div>
      <div style={{flex:1,padding:28,maxWidth:1100,width:"100%",margin:"0 auto"}}>
        {tab==="dashboard"&&<DashTab data={data}/>}
        {tab==="questions"&&<QTab questions={data?.questions||[]} onRefresh={fetch}/>}
        {tab==="sessions"&&<STab sessions={data?.sessions||[]} questions={data?.questions||[]} onRefresh={fetch}/>}
        {tab==="settings"&&<CfgTab config={data?.config} onRefresh={fetch}/>}
      </div>
    </div>
  );
}

/* ── Dashboard ─────────────────────────────────────────────────────────── */
function DashTab({data}){
  if(!data) return null;
  const {stats,sessions,questions}=data;
  return(
    <div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:12,marginBottom:28}}>
        {[["Total",stats.total,"var(--purple-l)"],["Solved",stats.solved,"var(--green)"],["Submitted",stats.submitted,"var(--amber)"],["Timed Out",stats.timedout,"var(--red)"],["Waiting",stats.waiting,"var(--t2)"],["Tab Switch ⚠",sessions.filter(s=>(s.tabSwitches||0)>0).length,"var(--amber)"]].map(([l,v,c])=>(
          <div key={l} style={{background:"var(--bg2)",border:"1px solid var(--border)",borderRadius:"var(--r-md)",padding:"16px 18px"}}>
            <p style={{fontSize:11,color:"var(--t3)",marginBottom:8,letterSpacing:1}}>{l.toUpperCase()}</p>
            <p style={{fontSize:32,fontWeight:700,color:c,fontFamily:"var(--mono)"}}>{v}</p>
          </div>
        ))}
      </div>
      <h3 style={{fontSize:13,fontWeight:700,letterSpacing:2,color:"var(--t3)",marginBottom:14}}>LIVE SESSION PAIRS</h3>
      {Array.from({length:Math.ceil(sessions.length/2)},(_,i)=>{
        const s1=sessions[i*2],s2=sessions[i*2+1];
        if(!s1||!s2) return null;
        const q=questions[s1.questionIndex];
        const both=s1.loggedIn&&s2.loggedIn;
        return(
          <div key={i} style={{background:"var(--bg2)",border:`1px solid ${both?"rgba(0,229,255,.2)":"var(--border)"}`,borderRadius:"var(--r-md)",padding:"14px 18px",marginBottom:10}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
              <span className="badge purple">Pair {i+1}</span>
              {both&&<span className="badge cyan">● BOTH ONLINE</span>}
              <span style={{fontSize:12,color:"var(--t3)"}}>→ {q?.title||"No question"}</span>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {[s1,s2].map(s=><SCard key={s.id} s={s}/>)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SCard({s,onReset}){
  const col=s.timedOut?"var(--red)":s.submission?.allPassed?"var(--green)":s.status==="submitted"?"var(--amber)":s.loggedIn?"var(--cyan)":"var(--t3)";
  const lbl=s.timedOut?"TIMED OUT":s.submission?.allPassed?"SOLVED":s.status==="submitted"?"SUBMITTED":s.loggedIn?"ONLINE":"WAITING";
  const tabs=s.tabSwitches||0;
  return(
    <div style={{background:"var(--bg3)",borderRadius:"var(--r-md)",padding:"12px 16px",border:`1px solid ${s.timedOut?"rgba(255,82,82,.2)":s.submission?.allPassed?"rgba(0,230,118,.2)":s.loggedIn?"rgba(0,229,255,.15)":"var(--border)"}`}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:s.submission||tabs>0?8:0}}>
        <span style={{fontFamily:"var(--mono)",fontSize:15,fontWeight:700,color:s.loggedIn?"var(--cyan)":"var(--t1)"}}>{s.id}</span>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          {tabs>0&&(
            <span style={{fontSize:10,fontWeight:700,color:tabs>=3?"var(--red)":"var(--amber)",background:tabs>=3?"rgba(255,82,82,.12)":"rgba(255,171,64,.1)",border:`1px solid ${tabs>=3?"rgba(255,82,82,.3)":"rgba(255,171,64,.3)"}`,borderRadius:4,padding:"2px 7px",fontFamily:"var(--mono)",letterSpacing:0.5}}>
              ⚠ {tabs} TAB SWITCH{tabs>1?"ES":""}
            </span>
          )}
          <span style={{width:6,height:6,borderRadius:"50%",background:col,display:"inline-block",boxShadow:`0 0 6px ${col}`}}/>
          <span style={{fontSize:10,fontWeight:700,color:col,letterSpacing:1}}>{lbl}</span>
        </div>
      </div>
      {s.loginTime&&<p style={{fontSize:11,color:"var(--t3)",fontFamily:"var(--mono)",marginBottom:4}}>Login: {new Date(s.loginTime).toLocaleTimeString()}</p>}
      {s.submission&&<div style={{fontSize:12,color:"var(--t3)",lineHeight:1.7}}>
        <div>At: {s.submission.timestamp}</div>
        <div style={{color:s.submission.allPassed?"var(--green)":"var(--amber)"}}>{s.submission.passed}/{s.submission.total} tests passed</div>
      </div>}
      {onReset&&<button className="btn" style={{padding:"4px 10px",fontSize:11,marginTop:8}} onClick={onReset}>Reset</button>}
    </div>
  );
}

/* ── Questions ─────────────────────────────────────────────────────────── */
function QTab({questions,onRefresh}){
  const [full,setFull]=useState([]);
  const [showForm,setShowForm]=useState(false);
  const [editId,setEditId]=useState(null);
  const [saving,setSaving]=useState(false);
  const [starterLang,setStarterLang]=useState("javascript");
  const empty={title:"",description:"",difficulty:"Easy",starterCode:{javascript:"",python:"",java:"",c:"",cpp:"",csharp:""},testCases:[{input:"",expected:""}]};
  const [form,setForm]=useState(empty);

  useEffect(()=>{ api.get("/questions/all").then(r=>setFull(r.data)).catch(()=>{}); },[questions]);

  const openAdd=()=>{ setEditId(null); setForm(empty); setShowForm(true); };
  const openEdit=q=>{ setEditId(q.id); setForm({...q,testCases:q.testCases.map(t=>({...t}))}); setShowForm(true); };
  const save=async()=>{
    if(!form.title.trim()) return alert("Title required");
    setSaving(true);
    try{
      if(editId) await api.put(`/questions/${editId}`,form);
      else       await api.post("/questions",form);
      setShowForm(false); onRefresh();
      const r=await api.get("/questions/all"); setFull(r.data);
    }catch(e){ alert(e.response?.data?.error||"Save failed"); }
    finally{ setSaving(false); }
  };
  const del=async id=>{ if(!window.confirm("Delete?")) return; await api.delete(`/questions/${id}`); onRefresh(); const r=await api.get("/questions/all"); setFull(r.data); };
  const addTC=()=>setForm(f=>({...f,testCases:[...f.testCases,{input:"",expected:""}]}));
  const delTC=i=>setForm(f=>({...f,testCases:f.testCases.filter((_,j)=>j!==i)}));
  const updTC=(i,k,v)=>setForm(f=>({...f,testCases:f.testCases.map((t,j)=>j===i?{...t,[k]:v}:t)}));

  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <h2 style={{fontFamily:"var(--display)",fontSize:17,fontWeight:700,letterSpacing:1,color:"var(--purple-l)"}}>QUESTIONS ({full.length})</h2>
        {!showForm&&<button className="btn primary" onClick={openAdd}>+ Add Question</button>}
      </div>
      {!showForm?(
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
          {full.map((q,i)=>(
            <div key={q.id} style={{background:"var(--bg2)",border:"1px solid var(--border)",borderRadius:"var(--r-lg)",padding:"18px 20px"}}>
              <div style={{display:"flex",alignItems:"start",justifyContent:"space-between",marginBottom:10}}>
                <div>
                  <div style={{display:"flex",gap:6,marginBottom:8}}>
                    <span className="badge purple">Q{i+1}</span>
                    <span className={`badge ${q.difficulty==="Easy"?"green":q.difficulty==="Hard"?"red":"amber"}`}>{q.difficulty}</span>
                  </div>
                  <p style={{fontSize:15,fontWeight:600}}>{q.title}</p>
                </div>
                <div style={{display:"flex",gap:6}}>
                  <button className="btn" style={{padding:"5px 12px",fontSize:11}} onClick={()=>openEdit(q)}>Edit</button>
                  <button className="btn danger" style={{padding:"5px 12px",fontSize:11}} onClick={()=>del(q.id)}>Del</button>
                </div>
              </div>
              <p style={{fontSize:13,color:"var(--t3)",lineHeight:1.6,marginBottom:8}}>{q.description}</p>
              <p style={{fontSize:12,color:"var(--purple)",fontFamily:"var(--mono)"}}>{q.testCases.length} test cases</p>
            </div>
          ))}
        </div>
      ):(
        <div style={{background:"var(--bg2)",border:"1px solid var(--border)",borderRadius:"var(--r-lg)",padding:24}}>
          <h3 style={{fontFamily:"var(--display)",fontSize:15,fontWeight:700,letterSpacing:1,color:"var(--cyan)",marginBottom:20}}>{editId?"EDIT QUESTION":"NEW QUESTION"}</h3>
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 140px",gap:12}}>
              <div><label style={{fontSize:11,color:"var(--t3)",display:"block",marginBottom:6,letterSpacing:1}}>TITLE *</label>
                <input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} className="inp" placeholder="Question title"/></div>
              <div><label style={{fontSize:11,color:"var(--t3)",display:"block",marginBottom:6,letterSpacing:1}}>DIFFICULTY</label>
                <select value={form.difficulty} onChange={e=>setForm(f=>({...f,difficulty:e.target.value}))} style={{width:"100%",padding:"10px 12px",borderRadius:"var(--r-sm)",border:"1px solid var(--border)",background:"var(--bg1)",color:"var(--t1)",fontSize:14,fontFamily:"var(--sans)"}}>
                  <option>Easy</option><option>Medium</option><option>Hard</option>
                </select></div>
            </div>
            <div><label style={{fontSize:11,color:"var(--t3)",display:"block",marginBottom:6,letterSpacing:1}}>DESCRIPTION</label>
              <textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} className="inp" rows={3} placeholder="Problem statement..." style={{resize:"vertical"}}/></div>
            <div>
              <label style={{fontSize:11,color:"var(--t3)",display:"block",marginBottom:8,letterSpacing:1}}>STARTER CODE</label>
              <div style={{display:"flex",gap:4,marginBottom:8,flexWrap:"wrap"}}>
                {["javascript","python","java","c","cpp","csharp"].map(l=>(
                  <button key={l} onClick={()=>setStarterLang(l)} style={{padding:"5px 12px",borderRadius:"var(--r-sm)",fontSize:12,fontFamily:"var(--mono)",cursor:"pointer",background:starterLang===l?"var(--purple-d)":"var(--bg1)",border:`1px solid ${starterLang===l?"var(--purple)":"var(--border)"}`,color:starterLang===l?"var(--purple-l)":"var(--t3)"}}>{l}</button>
                ))}
              </div>
              <textarea value={form.starterCode?.[starterLang]||""} onChange={e=>setForm(f=>({...f,starterCode:{...f.starterCode,[starterLang]:e.target.value}}))}
                className="inp" rows={6} placeholder={`Starter code for ${starterLang}...`} style={{fontFamily:"var(--mono)",fontSize:12,resize:"vertical"}}/>
            </div>
            <div>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                <label style={{fontSize:11,color:"var(--t3)",letterSpacing:1}}>TEST CASES *</label>
                <button className="btn success" style={{padding:"4px 12px",fontSize:11}} onClick={addTC}>+ Add Case</button>
              </div>
              {form.testCases.map((tc,i)=>(
                <div key={i} style={{display:"grid",gridTemplateColumns:"1fr 1fr auto",gap:8,marginBottom:8}}>
                  <div>{i===0&&<p style={{fontSize:10,color:"var(--t3)",marginBottom:4}}>Input (\n = new line)</p>}
                    <textarea value={tc.input} onChange={e=>updTC(i,"input",e.target.value)} rows={2} style={{width:"100%",padding:"8px 10px",borderRadius:"var(--r-sm)",border:"1px solid var(--border)",background:"var(--bg1)",color:"var(--t1)",fontSize:12,fontFamily:"var(--mono)",resize:"vertical"}}/></div>
                  <div>{i===0&&<p style={{fontSize:10,color:"var(--t3)",marginBottom:4}}>Expected output</p>}
                    <textarea value={tc.expected} onChange={e=>updTC(i,"expected",e.target.value)} rows={2} style={{width:"100%",padding:"8px 10px",borderRadius:"var(--r-sm)",border:"1px solid var(--border)",background:"var(--bg1)",color:"var(--t1)",fontSize:12,fontFamily:"var(--mono)",resize:"vertical"}}/></div>
                  <button className="btn danger" style={{padding:"6px 10px",fontSize:11,marginTop:i===0?20:0}} onClick={()=>delTC(i)}>✕</button>
                </div>
              ))}
            </div>
            <div style={{display:"flex",gap:8}}>
              <button className="btn primary" onClick={save} disabled={saving}>{saving?"Saving...":editId?"Update":"Add Question"}</button>
              <button className="btn" onClick={()=>{setShowForm(false);setEditId(null);}}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Sessions ──────────────────────────────────────────────────────────── */
function STab({sessions,questions,onRefresh}){
  const addPair=async()=>{
    const qi=Math.floor(sessions.length/2)%Math.max(questions.length,1);
    await api.post("/sessions/pair",{questionIndex:qi}); onRefresh();
  };
  const changeQ=async(id,qi)=>{ await api.patch(`/sessions/${id}`,{questionIndex:parseInt(qi)}); onRefresh(); };
  const reset=async id=>{ await api.patch(`/sessions/${id}`,{action:"reset"}); onRefresh(); };
  const timeout=async id=>{ if(!window.confirm("Force timeout both?")) return; await api.patch(`/sessions/${id}`,{action:"timeout"}); onRefresh(); };
  const del=async id=>{ if(!window.confirm("Delete pair?")) return; await api.delete(`/sessions/${id}`); onRefresh(); };

  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <h2 style={{fontFamily:"var(--display)",fontSize:17,fontWeight:700,letterSpacing:1,color:"var(--purple-l)"}}>SESSIONS ({sessions.length})</h2>
        <button className="btn success" onClick={addPair}>+ Add Session Pair</button>
      </div>
      {Array.from({length:Math.ceil(sessions.length/2)},(_,i)=>{
        const s1=sessions[i*2],s2=sessions[i*2+1]; if(!s1||!s2) return null;
        const both=s1.loggedIn&&s2.loggedIn;
        return(
          <div key={i} style={{background:"var(--bg2)",border:`1px solid ${both?"rgba(0,229,255,.2)":"var(--border)"}`,borderRadius:"var(--r-lg)",padding:"16px 20px",marginBottom:12}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <span className="badge purple">Pair {i+1}</span>
                {both&&<span className="badge cyan">● BOTH ONLINE</span>}
                <span style={{fontSize:12,color:"var(--t3)"}}>Question:</span>
                <select value={s1.questionIndex} onChange={e=>changeQ(s1.id,e.target.value)} style={{padding:"4px 10px",borderRadius:"var(--r-sm)",border:"1px solid var(--border)",background:"var(--bg1)",color:"var(--t1)",fontSize:12,fontFamily:"var(--sans)"}}>
                  {questions.map((q,qi)=><option key={q.id} value={qi}>Q{qi+1}: {q.title}</option>)}
                </select>
              </div>
              <div style={{display:"flex",gap:6}}>
                <button className="btn danger" style={{padding:"4px 12px",fontSize:11}} onClick={()=>timeout(s1.id)}>Force Timeout</button>
                <button className="btn danger" style={{padding:"4px 12px",fontSize:11}} onClick={()=>del(s1.id)}>Delete Pair</button>
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              <SCard s={s1} onReset={()=>reset(s1.id)}/>
              <SCard s={s2} onReset={()=>reset(s2.id)}/>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── Settings ──────────────────────────────────────────────────────────── */
function CfgTab({config,onRefresh}){
  const [timer,setTimer]=useState(config?.timerMinutes||30);
  const [pw,setPw]=useState(""); const [saving,setSaving]=useState(false); const [saved,setSaved]=useState(false);
  const save=async()=>{
    setSaving(true);
    try{ await api.put("/admin/config",{timerMinutes:timer,...(pw?{adminPassword:pw}:{})}); setSaved(true); setTimeout(()=>setSaved(false),2000); onRefresh(); }
    catch{ alert("Save failed"); }
    finally{ setSaving(false); }
  };
  return(
    <div style={{maxWidth:480}}>
      <h2 style={{fontFamily:"var(--display)",fontSize:17,fontWeight:700,letterSpacing:1,color:"var(--purple-l)",marginBottom:24}}>SETTINGS</h2>
      <div style={{background:"var(--bg2)",border:"1px solid var(--border)",borderRadius:"var(--r-lg)",padding:24,display:"flex",flexDirection:"column",gap:20}}>
        <div>
          <label style={{fontSize:13,fontWeight:600,display:"block",marginBottom:6,color:"var(--t2)"}}>Timer Duration (minutes)</label>
          <p style={{fontSize:12,color:"var(--t3)",marginBottom:10}}>Timer starts automatically the moment both participants in a pair log in.</p>
          <input type="number" min={1} max={180} value={timer} onChange={e=>setTimer(Number(e.target.value))}
            style={{width:100,padding:"10px 14px",borderRadius:"var(--r-sm)",border:"1px solid var(--border-c)",background:"var(--bg1)",color:"var(--cyan)",fontSize:20,textAlign:"center",fontFamily:"var(--mono)",fontWeight:700,outline:"none"}}/>
        </div>
        <div>
          <label style={{fontSize:13,fontWeight:600,display:"block",marginBottom:6,color:"var(--t2)"}}>Change Admin Password</label>
          <input type="password" value={pw} onChange={e=>setPw(e.target.value)} className="inp" placeholder="New password (leave blank to keep current)"/>
        </div>
        <button className="btn primary" onClick={save} disabled={saving} style={{padding:"11px 28px",fontSize:14}}>
          {saving?"Saving...":saved?"✓ Saved!":"Save Settings"}
        </button>
        <div style={{background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:"var(--r-md)",padding:"14px 16px"}}>
          <p style={{fontSize:11,fontWeight:700,letterSpacing:1,color:"var(--cyan)",marginBottom:6}}>JUDGE0 INTEGRATION</p>
          <p style={{fontSize:12,color:"var(--t3)",lineHeight:1.7}}>
            Set <code style={{fontFamily:"var(--mono)",color:"var(--purple-l)"}}>JUDGE0_URL</code> and <code style={{fontFamily:"var(--mono)",color:"var(--purple-l)"}}>JUDGE0_KEY</code> in backend environment for Python, Java, C, C++, C# execution.
          </p>
        </div>
      </div>
    </div>
  );
}
