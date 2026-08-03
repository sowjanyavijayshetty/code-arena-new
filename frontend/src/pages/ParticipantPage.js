
import React,{useState,useEffect,useRef,useCallback} from "react";
import {useNavigate} from "react-router-dom";
import CodeMirror from "@uiw/react-codemirror";
import {oneDark} from "@codemirror/theme-one-dark";
import {javascript} from "@codemirror/lang-javascript";
import {python} from "@codemirror/lang-python";
import {java} from "@codemirror/lang-java";
import {cpp} from "@codemirror/lang-cpp";
import {indentUnit} from "@codemirror/language";
import {EditorState} from "@codemirror/state";
import api from "../utils/api";

const indent4 = indentUnit.of("    ");  // 4-space indent
const indent2 = indentUnit.of("  ");    // 2-space indent for JS

const LANGS = {
  javascript: { label:"JavaScript (Node.js)", ext:[javascript(), indent2] },
  python:     { label:"Python 3",             ext:[python(),     indent4] },
  java:       { label:"Java",                 ext:[java(),       indent4] },
  c:          { label:"C",                    ext:[cpp(),        indent4] },
  cpp:        { label:"C++",                  ext:[cpp(),        indent4] },
  csharp:     { label:"C#",                   ext:[indent4]               },
};

const BASE = process.env.REACT_APP_API_URL || "";

/* sendBeacon on tab close */
function useLeaveBeacon(sessionId, active) {
  useEffect(() => {
    if (!sessionId || !active) return;
    const handler = () => {
      const url  = `${BASE}/api/sessions/${sessionId}/leave`;
      const blob = new Blob([JSON.stringify({})], {type:"application/json"});
      navigator.sendBeacon(url, blob);
    };
    window.addEventListener("beforeunload", handler);
    window.addEventListener("pagehide",     handler);
    return () => {
      window.removeEventListener("beforeunload", handler);
      window.removeEventListener("pagehide",     handler);
    };
  }, [sessionId, active]);
}

/* Tab-switch detection anti-cheat — reports each switch to backend */
function useAntiCheat(active, sessionId, onViolation) {
  const count = useRef(0);
  useEffect(() => {
    if (!active) return;
    const handler = () => {
      if (document.hidden) {
        count.current += 1;
        onViolation(count.current);
        /* Report to backend so admin can see it */
        if (sessionId) {
          api.post(`/sessions/${sessionId}/tabswitch`).catch(()=>{});
        }
      }
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, [active, sessionId, onViolation]);
}

/* ── Waiting screen ─────────────────────────────────────────────────────── */
function WaitingScreen({sessionId, pairedId, onReady}) {
  const [dots,setDots]         = useState("");
  const [oppReady,setOppReady] = useState(false);

  useEffect(()=>{
    const t = setInterval(()=>setDots(d=>d.length>=3?"":d+"."),600);
    return ()=>clearInterval(t);
  },[]);

  /* Poll /poll — purely reads state, never mutates */
  useEffect(()=>{
    const poll = setInterval(async()=>{
      try{
        const r = await api.get(`/sessions/${sessionId}/poll`);
        const s = r.data.session;
        if(s.timedOut||s.status==="timedout"){ clearInterval(poll); onReady(r.data,true); return; }
        setOppReady(s.opponentLoggedIn);
        if(s.bothLoggedIn){ clearInterval(poll); setOppReady(true); setTimeout(()=>onReady(r.data,false),700); }
      }catch{}
    },2000);
    return ()=>clearInterval(poll);
  },[sessionId]);

  return(
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:24,position:"relative",overflow:"hidden"}}>
      <div style={{position:"fixed",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:500,height:500,borderRadius:"50%",background:"radial-gradient(circle,rgba(124,77,255,.15) 0%,transparent 70%)",animation:"pulse 2s ease-in-out infinite",pointerEvents:"none"}}/>
      <style>{`@keyframes pulse{0%,100%{opacity:.6;transform:translate(-50%,-50%) scale(1)}50%{opacity:1;transform:translate(-50%,-50%) scale(1.1)}} @keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div style={{textAlign:"center",maxWidth:440,position:"relative",zIndex:1}}>
        <div style={{position:"relative",width:100,height:100,margin:"0 auto 32px"}}>
          <div style={{width:100,height:100,border:"2px solid transparent",borderTopColor:"var(--purple)",borderRightColor:"var(--cyan)",borderRadius:"50%",animation:"spin 1.2s linear infinite",position:"absolute"}}/>
          <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",fontSize:32}}>⌨</div>
        </div>
        <h2 style={{fontFamily:"var(--display)",fontSize:22,fontWeight:700,color:"var(--purple-l)",letterSpacing:2,marginBottom:10}}>WAITING FOR OPPONENT</h2>
        <p style={{color:"var(--t2)",fontSize:14,marginBottom:32}}>Challenge begins once both participants are logged in{dots}</p>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:28}}>
          {[{id:sessionId,label:"You",ready:true},{id:pairedId||"???",label:"Opponent",ready:oppReady}].map(p=>(
            <div key={p.id} style={{background:p.ready?"rgba(0,230,118,.06)":"var(--bg2)",border:`1px solid ${p.ready?"rgba(0,230,118,.25)":"var(--border)"}`,borderRadius:"var(--r-md)",padding:"16px 18px",transition:"all .5s"}}>
              <p style={{fontSize:11,color:"var(--t3)",marginBottom:6,letterSpacing:1}}>{p.label.toUpperCase()}</p>
              <p style={{fontFamily:"var(--mono)",fontSize:18,fontWeight:700,color:p.ready?"var(--green)":"var(--t1)",marginBottom:6}}>{p.id}</p>
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                <span style={{width:8,height:8,borderRadius:"50%",background:p.ready?"var(--green)":"var(--t3)",boxShadow:p.ready?"0 0 8px var(--green)":"none",display:"inline-block",transition:"all .4s"}}/>
                <span style={{fontSize:12,color:p.ready?"var(--green)":"var(--t3)"}}>{p.ready?"Ready":"Not connected"}</span>
              </div>
            </div>
          ))}
        </div>
        {oppReady&&<div style={{background:"rgba(0,229,255,.06)",border:"1px solid rgba(0,229,255,.2)",borderRadius:"var(--r-md)",padding:"12px 20px"}}>
          <p style={{fontSize:13,color:"var(--cyan)",fontWeight:600}}>Both players ready — launching challenge...</p>
        </div>}
      </div>
    </div>
  );
}

/* ── Timed-out screen ───────────────────────────────────────────────────── */
function TimedOutScreen({session,onBack}){
  const sub=session.submission;
  return(
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
      <div style={{textAlign:"center",maxWidth:460}}>
        <div style={{fontSize:72,marginBottom:16,filter:"drop-shadow(0 0 20px rgba(255,82,82,.5))"}}>⏱</div>
        <h2 style={{fontFamily:"var(--display)",fontSize:28,fontWeight:900,color:"var(--red)",marginBottom:10,letterSpacing:2}}>SESSION ENDED</h2>
        <p style={{color:"var(--t2)",fontSize:14,lineHeight:1.8,marginBottom:28}}>
          {sub?`You submitted at ${sub.timestamp} — scored ${sub.passed}/${sub.total} test cases.`
              :"Your session has been closed. Time expired or your opponent solved it first."}
        </p>
        <button className="btn" onClick={onBack}>← Back to Home</button>
      </div>
    </div>
  );
}

/* ── Success screen ─────────────────────────────────────────────────────── */
function SuccessScreen({sessionId,result,lang,onBack}){
  return(
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
      <style>{`@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}`}</style>
      <div style={{textAlign:"center",maxWidth:460}}>
        <div style={{fontSize:80,marginBottom:16,animation:"float 2s ease-in-out infinite",display:"inline-block"}}>🏆</div>
        <h2 style={{fontFamily:"var(--display)",fontSize:28,fontWeight:900,color:"var(--green)",marginBottom:10,letterSpacing:2,textShadow:"0 0 30px rgba(0,230,118,.5)"}}>ALL TESTS PASSED!</h2>
        <p style={{color:"var(--t2)",fontSize:14,marginBottom:28,lineHeight:1.7}}>Your solution has been accepted. Your opponent's session has been automatically closed.</p>
        <div style={{background:"var(--bg2)",border:"1px solid rgba(0,230,118,.2)",borderRadius:"var(--r-md)",padding:"20px 24px",textAlign:"left",marginBottom:24}}>
          {[["Session",sessionId],["Submitted at",result.timestamp],["Tests passed",`${result.passed} / ${result.total}`],["Language",LANGS[lang]?.label||lang]].map(([l,v])=>(
            <div key={l} style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
              <span style={{color:"var(--t3)",fontSize:13}}>{l}</span>
              <span style={{fontSize:13,color:l==="Tests passed"?"var(--green)":"var(--t1)",fontFamily:l==="Session"?"var(--mono)":undefined,fontWeight:l==="Session"?700:400}}>{v}</span>
            </div>
          ))}
        </div>
        <button className="btn" onClick={onBack}>← Back to Home</button>
      </div>
    </div>
  );
}

/* ── Main page ──────────────────────────────────────────────────────────── */
export default function ParticipantPage(){
  const nav = useNavigate();
  const [input,setInput]       = useState("");
  const [joinErr,setJoinErr]   = useState("");
  const [joining,setJoining]   = useState(false);

  /* After join */
  const [sessionId,setSessionId]   = useState(null);
  const [sessionData,setSessionData] = useState(null);   // full { session, question, config }
  const [waiting,setWaiting]       = useState(false);

  /* Editor */
  const [lang,setLang]         = useState("javascript");
  const [code,setCode]         = useState("");
  const [running,setRunning]   = useState(false);
  const [submitting,setSubmitting] = useState(false);
  const [results,setResults]   = useState(null);
  const [submitResult,setSubmitResult] = useState(null);

  /* Timer */
  const [timeLeft,setTimeLeft] = useState(null);
  const timerRef = useRef(null);

  /* Anti-cheat warning */
  const [tabWarning,setTabWarning] = useState(0);

  const session  = sessionData?.session;
  const question = sessionData?.question;
  const timerMin = sessionData?.config?.timerMinutes || 30;

  /* sendBeacon on close — only while active, not after solved */
  const leaveActive = sessionId && !submitResult?.allPassed && !session?.timedOut;
  useLeaveBeacon(sessionId, leaveActive);

  /* Anti-cheat — active once both are in and competing */
  useAntiCheat(!!question && !submitResult?.allPassed && !session?.timedOut,
    sessionId, count => setTabWarning(count));

  /* Poll for paired-session timeout while in editor */
  useEffect(()=>{
    if(!sessionId||waiting||!question||session?.timedOut||submitResult?.allPassed) return;
    const poll=setInterval(async()=>{
      try{
        const r=await api.get(`/sessions/${sessionId}/poll`);
        if(r.data.session.timedOut||r.data.session.status==="timedout"){
          setSessionData(d=>({...d,session:r.data.session}));
        }
      }catch{}
    },3000);
    return ()=>clearInterval(poll);
  },[sessionId,waiting,question,session?.timedOut,submitResult]);

  /* Countdown */
  useEffect(()=>{
    if(timeLeft===null||waiting) return;
    if(timeLeft<=0){
      clearTimeout(timerRef.current);
      api.patch(`/sessions/${sessionId}`,{action:"timeout"}).catch(()=>{});
      setSessionData(d=>({...d,session:{...d.session,timedOut:true,status:"timedout"}}));
      return;
    }
    timerRef.current=setTimeout(()=>setTimeLeft(t=>t-1),1000);
    return ()=>clearTimeout(timerRef.current);
  },[timeLeft,waiting,sessionId]);

  const startGame = useCallback((data) => {
    setSessionData(data);
    const l="javascript";
    setLang(l);
    setCode(data.question?.starterCode?.[l]||"");
    setTimeLeft((data.config?.timerMinutes||30)*60);
    setWaiting(false);
  },[]);

  /* JOIN */
  const joinSession = async () => {
    if(!input.trim()) return;
    setJoining(true); setJoinErr("");
    try{
      /* POST /join — clean, one-time action */
      const r = await api.post(`/sessions/${input.trim().toUpperCase()}/join`);
      const data = r.data;
      setSessionId(data.session.id);
      setSessionData(data);
      if(data.session.timedOut){ setWaiting(false); }
      else if(data.session.bothLoggedIn){ startGame(data); }
      else{ setWaiting(true); }
    }catch(e){
      const code=e.response?.status;
      if(code===423) setJoinErr("This session is already in use by another participant.");
      else if(code===410) setJoinErr("This session has already ended.");
      else setJoinErr(e.response?.data?.error||"Session not found. Check your ID.");
    }finally{ setJoining(false); }
  };

  /* Called by WaitingScreen when both ready */
  const handleReady = useCallback((data, timedOut) => {
    if(timedOut){ setSessionData(data); setWaiting(false); return; }
    startGame(data);
  },[startGame]);

  const changeLang = l => { setLang(l); setCode(question?.starterCode?.[l]||""); setResults(null); };

  const runCode = async () => {
    if(!question||!sessionId) return;
    setRunning(true); setResults(null);
    try{ const r=await api.post(`/submit/${sessionId}`,{code,language:lang}); setResults(r.data.results); }
    catch(e){ alert(e.response?.data?.error||"Execution failed"); }
    finally{ setRunning(false); }
  };

  const submitCode = async () => {
    if(!question||!sessionId) return;
    if(!window.confirm("Submit your solution? This will be your official submission.")) return;
    setSubmitting(true);
    try{
      const r=await api.post(`/submit/${sessionId}`,{code,language:lang});
      setResults(r.data.results);
      setSubmitResult(r.data);
      setSessionData(d=>({...d,session:{...d.session,status:"submitted",submission:{timestamp:r.data.timestamp,passed:r.data.passed,total:r.data.total,allPassed:r.data.allPassed,language:lang}}}));
    }catch(e){ alert(e.response?.data?.error||"Submission failed"); }
    finally{ setSubmitting(false); }
  };

  const fmt = s => s==null?"--:--":`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
  const back = () => nav("/");

  /* ── Join screen */
  if(!sessionId){
    return(
      <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:24,position:"relative"}}>
        <div style={{position:"fixed",top:"30%",left:"50%",transform:"translateX(-50%)",width:500,height:500,borderRadius:"50%",background:"radial-gradient(circle,rgba(124,77,255,.12) 0%,transparent 70%)",pointerEvents:"none"}}/>
        <div style={{width:"100%",maxWidth:420,textAlign:"center",position:"relative",zIndex:1}}>
          <button onClick={back} style={{background:"none",border:"none",color:"var(--t3)",fontSize:13,marginBottom:28,cursor:"pointer",fontFamily:"var(--sans)"}}>← Back</button>
          <div style={{width:72,height:72,borderRadius:20,background:"linear-gradient(135deg,var(--purple),var(--violet))",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px",fontSize:34,boxShadow:"0 0 40px var(--purple-g)"}}>⌨</div>
          <h1 style={{fontFamily:"var(--display)",fontSize:26,fontWeight:900,letterSpacing:2,color:"var(--purple-l)",marginBottom:8}}>JOIN ARENA</h1>
          <p style={{color:"var(--t3)",fontSize:13,marginBottom:32}}>Enter your session ID to join the competition</p>
          <input value={input} onChange={e=>setInput(e.target.value.toUpperCase())} onKeyDown={e=>e.key==="Enter"&&joinSession()} placeholder="e.g. S01"
            className="inp" style={{textAlign:"center",fontSize:28,fontFamily:"var(--mono)",fontWeight:700,letterSpacing:6,marginBottom:12,padding:16,color:"var(--cyan)",border:"1px solid var(--border-c)"}} autoFocus/>
          {joinErr&&<div style={{background:"var(--red-d)",border:"1px solid rgba(255,82,82,.2)",borderRadius:"var(--r-sm)",padding:"10px 14px",marginBottom:12}}><p style={{color:"var(--red)",fontSize:13}}>{joinErr}</p></div>}
          <button className="btn cyan" onClick={joinSession} disabled={joining} style={{width:"100%",padding:13,fontSize:15,fontFamily:"var(--display)",letterSpacing:2}}>
            {joining?"CONNECTING...":"ENTER ARENA →"}
          </button>
          <p style={{fontSize:12,color:"var(--t3)",marginTop:20}}>Get your session ID from the organiser</p>
        </div>
      </div>
    );
  }

  /* ── Timed out */
  if(session?.timedOut||session?.status==="timedout")
    return <TimedOutScreen session={session} onBack={back}/>;

  /* ── Waiting for opponent */
  if(waiting)
    return <WaitingScreen sessionId={sessionId} pairedId={session?.pairedWith} onReady={handleReady}/>;

  /* ── Solved */
  if(submitResult?.allPassed)
    return <SuccessScreen sessionId={sessionId} result={submitResult} lang={lang} onBack={back}/>;

  /* ── Editor */
  const pct  = timeLeft!=null?(timeLeft/(timerMin*60))*100:100;
  const tCol = pct>50?"var(--green)":pct>20?"var(--amber)":"var(--red)";
  const tGlow= pct>50?"rgba(0,230,118,.4)":pct>20?"rgba(255,171,64,.4)":"rgba(255,82,82,.5)";

  return(
    <div style={{height:"100vh",display:"flex",flexDirection:"column",background:"var(--bg0)"}}>
      {/* Tab-switch warning — permanent, cannot be dismissed */}
      {tabWarning>0&&tabWarning<3&&(
        <div style={{background:"rgba(255,82,82,.18)",borderBottom:"2px solid var(--red)",padding:"10px 20px",display:"flex",alignItems:"center",gap:10,flexShrink:0,userSelect:"none"}}>
          <span style={{fontSize:16}}>🚨</span>
          <span style={{color:"var(--red)",fontSize:13,fontWeight:700}}>
            WARNING {tabWarning}/3 — Tab switch detected. {3-tabWarning} violation{3-tabWarning===1?"":"s"} remaining before your session is locked.
          </span>
        </div>
      )}
      {/* Hard lock after 3 violations */}
      {tabWarning>=3&&(
        <div style={{position:"fixed",inset:0,zIndex:9999,background:"rgba(4,4,14,.97)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",userSelect:"none"}}>
          <div style={{fontSize:72,marginBottom:20,filter:"drop-shadow(0 0 30px rgba(255,82,82,.7))"}}>🚫</div>
          <h2 style={{fontFamily:"var(--display)",fontSize:26,fontWeight:900,color:"var(--red)",letterSpacing:2,marginBottom:12,textAlign:"center"}}>SESSION LOCKED</h2>
          <p style={{color:"var(--t2)",fontSize:15,lineHeight:1.8,textAlign:"center",maxWidth:420,marginBottom:24}}>
            You switched tabs <strong style={{color:"var(--red)"}}>3 times</strong>. Your session has been locked for attempted cheating. Please contact the organiser.
          </p>
          <div style={{background:"var(--bg2)",border:"1px solid rgba(255,82,82,.3)",borderRadius:"var(--r-md)",padding:"14px 28px"}}>
            <p style={{fontSize:12,color:"var(--t3)",fontFamily:"var(--mono)"}}>Session: <span style={{color:"var(--t1)",fontWeight:700}}>{sessionId}</span></p>
          </div>
        </div>
      )}

      {/* Top bar */}
      <div style={{flexShrink:0,background:"rgba(7,7,26,.95)",borderBottom:"1px solid var(--border)",padding:"0 20px",display:"flex",alignItems:"center",justifyContent:"space-between",height:52,backdropFilter:"blur(8px)"}}>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <span style={{fontFamily:"var(--display)",fontSize:11,fontWeight:700,letterSpacing:2,color:"var(--purple)"}}>CODE CREST</span>
          <div style={{width:1,height:20,background:"var(--border)"}}/>
          <span style={{fontFamily:"var(--mono)",fontSize:13,fontWeight:700,color:"var(--cyan)",background:"var(--cyan-d)",padding:"3px 12px",borderRadius:20,border:"1px solid rgba(0,229,255,.2)"}}>{sessionId}</span>
          <span style={{fontSize:14,fontWeight:600}}>{question?.title}</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:16}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:90,height:4,background:"var(--bg5)",borderRadius:2,overflow:"hidden"}}>
              <div style={{height:"100%",width:`${pct}%`,background:tCol,borderRadius:2,transition:"width 1s linear",boxShadow:`0 0 8px ${tGlow}`}}/>
            </div>
            <span style={{fontFamily:"var(--mono)",fontSize:16,fontWeight:700,color:tCol,minWidth:56,textShadow:`0 0 10px ${tGlow}`}}>{fmt(timeLeft)}</span>
          </div>
          <select value={lang} onChange={e=>changeLang(e.target.value)}
            style={{padding:"6px 12px",borderRadius:"var(--r-sm)",border:"1px solid var(--border)",background:"var(--bg2)",color:"var(--t1)",fontSize:12,fontFamily:"var(--mono)"}}>
            {Object.entries(LANGS).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
      </div>

      {/* Body */}
      <div style={{flex:1,display:"grid",gridTemplateColumns:"320px 1fr",minHeight:0,overflow:"hidden"}}>
        {/* Problem panel */}
        <div style={{borderRight:"1px solid var(--border)",overflowY:"auto",padding:20,background:"rgba(7,7,26,.7)"}}>
          <div style={{display:"inline-flex",gap:6,marginBottom:14}}>
            <span className="badge cyan">Q</span>
          </div>
          <h3 style={{fontSize:16,fontWeight:700,marginBottom:12}}>{question?.title}</h3>
          <p style={{fontSize:13,color:"var(--t2)",lineHeight:1.8,marginBottom:22}}>{question?.description}</p>
          <p style={{fontSize:10,fontWeight:700,letterSpacing:2,color:"var(--t3)",marginBottom:10}}>SAMPLE CASES</p>
          {(question?.sampleTestCases||[]).map((tc,i)=>(
            <div key={i} style={{background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:"var(--r-md)",padding:"12px 14px",marginBottom:10}}>
              <p style={{fontSize:10,color:"var(--t3)",marginBottom:8,letterSpacing:1}}>EXAMPLE {i+1}</p>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                {[["Input",tc.input,"var(--t2)"],["Output",tc.expected,"var(--cyan)"]].map(([l,v,c])=>(
                  <div key={l}><p style={{fontSize:10,color:"var(--t3)",marginBottom:4}}>{l}</p>
                  <pre style={{fontSize:12,fontFamily:"var(--mono)",color:c,whiteSpace:"pre-wrap",margin:0}}>{v}</pre></div>
                ))}
              </div>
            </div>
          ))}
          <div style={{background:"var(--bg3)",border:"1px solid var(--border)",borderRadius:"var(--r-md)",padding:"12px 14px",marginTop:8}}>
            <p style={{fontSize:10,fontWeight:700,letterSpacing:1,color:"var(--purple)",marginBottom:6}}>INPUT FORMAT</p>
            <p style={{fontSize:12,color:"var(--t3)",lineHeight:1.6}}>
              {lang==="javascript"?"Use readline() for input, console.log() for output."
               :lang==="python"?"Use input() to read lines, print() for output."
               :lang==="java"?"Use Scanner with System.in. Class must be named Main."
               :lang==="c"?"Use scanf for input, printf for output."
               :lang==="csharp"?"Use Console.ReadLine() for input, Console.WriteLine() for output."
               :"Use cin for input, cout for output."}
            </p>
          </div>
        </div>

        {/* Editor */}
        <div style={{display:"flex",flexDirection:"column",minHeight:0,overflow:"hidden"}}>
          <div style={{flex:1,overflow:"hidden"}}>
            <CodeMirror value={code} onChange={setCode} extensions={LANGS[lang]?.ext||[]} theme={oneDark}
              style={{height:"100%",fontSize:13}}
              basicSetup={{
                lineNumbers:true,
                foldGutter:true,
                autocompletion:true,
                indentOnInput:true,
                tabSize:4,
                closeBrackets:true,
                bracketMatching:true,
              }}/>
          </div>
          <div style={{flexShrink:0,background:"rgba(7,7,26,.95)",borderTop:"1px solid var(--border)",padding:"10px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",backdropFilter:"blur(8px)"}}>
            <button className="btn" onClick={runCode} disabled={running||submitting}>{running?"⏳ Running...":"▶ Run Code"}</button>
            <button className="btn primary" onClick={submitCode} disabled={submitting||running} style={{padding:"8px 32px",fontSize:14,fontFamily:"var(--display)",letterSpacing:1}}>
              {submitting?"SUBMITTING...":"✓ SUBMIT"}
            </button>
          </div>
          {results&&(
            <div style={{flexShrink:0,background:"var(--bg1)",borderTop:"1px solid var(--border)",maxHeight:260,overflowY:"auto",padding:"14px 20px"}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                <p style={{fontSize:11,fontWeight:700,letterSpacing:1,color:"var(--t3)"}}>
                  RESULTS — <span style={{color:results.filter(r=>r.passed&&!r.isComplexityTest).length===results.filter(r=>!r.isComplexityTest).length?"var(--green)":"var(--amber)"}}>{results.filter(r=>r.passed&&!r.isComplexityTest).length}/{results.filter(r=>!r.isComplexityTest).length} PASSED</span>
                </p>
                {submitResult&&<span style={{fontSize:12,color:"var(--t3)",fontFamily:"var(--mono)"}}>Submitted: {submitResult.timestamp}</span>}
              </div>
              {(()=>{
                /* Separate functional vs complexity test */
                const funcResults = results.filter(r=>!r.isComplexityTest);
                const complexityFail = results.find(r=>r.isComplexityTest && !r.passed);

                /* Find index of first failing functional test */
                const firstFail = funcResults.findIndex(r=>!r.passed);

                if(firstFail===-1 && !complexityFail){
                  /* All passed including complexity */
                  return(
                    <div style={{background:"rgba(0,230,118,.07)",border:"1px solid rgba(0,230,118,.25)",borderRadius:"var(--r-md)",padding:"14px 18px",textAlign:"center"}}>
                      <span style={{fontSize:20,marginRight:8}}>✅</span>
                      <span style={{color:"var(--green)",fontWeight:700,fontSize:14}}>All {funcResults.length} test cases passed!</span>
                    </div>
                  );
                }

                if(firstFail===-1 && complexityFail){
                  /* All functional tests passed but complexity check failed */
                  return(
                    <div>
                      <div style={{background:"rgba(0,230,118,.05)",border:"1px solid rgba(0,230,118,.15)",borderRadius:"var(--r-sm)",padding:"8px 14px",marginBottom:10,display:"flex",alignItems:"center",gap:8}}>
                        <span style={{color:"var(--green)",fontWeight:700,fontSize:12}}>✓ All {funcResults.length} test cases passed</span>
                      </div>
                      <div style={{background:"rgba(255,171,64,.07)",border:"1px solid rgba(255,171,64,.35)",borderRadius:"var(--r-md)",padding:"14px 16px"}}>
                        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                          <span style={{fontSize:18}}>⏱</span>
                          <span style={{fontSize:13,fontWeight:700,color:"var(--amber)"}}>TIME LIMIT EXCEEDED — Complexity Check Failed</span>
                        </div>
                        <p style={{fontSize:12,color:"var(--t2)",lineHeight:1.7,marginBottom:10}}>{complexityFail.error}</p>
                        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                          {[["Required",complexityFail.expected,"var(--cyan)"],["Result",complexityFail.actual,"var(--amber)"]].map(([l,v,c])=>(
                            <div key={l}>
                              <p style={{fontSize:10,color:"var(--t3)",marginBottom:3}}>{l}</p>
                              <pre style={{fontSize:12,fontFamily:"var(--mono)",color:c,margin:0}}>{v}</pre>
                            </div>
                          ))}
                        </div>
                        <p style={{fontSize:11,color:"var(--t3)",marginTop:10,fontStyle:"italic"}}>Optimise your algorithm's time/space complexity and resubmit.</p>
                      </div>
                    </div>
                  );
                }

                /* There are functional test failures — show first one only */
                return(
                  <div>
                    {firstFail>0&&(
                      <div style={{background:"rgba(0,230,118,.05)",border:"1px solid rgba(0,230,118,.15)",borderRadius:"var(--r-sm)",padding:"8px 14px",marginBottom:8,display:"flex",alignItems:"center",gap:8}}>
                        <span style={{color:"var(--green)",fontWeight:700,fontSize:12}}>✓ {firstFail} test{firstFail>1?"s":""} passed</span>
                      </div>
                    )}
                    <div style={{background:"rgba(255,82,82,.06)",border:"1px solid rgba(255,82,82,.25)",borderRadius:"var(--r-md)",padding:"12px 16px",marginBottom:8}}>
                      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                        <span style={{fontSize:12,fontWeight:700,color:"var(--red)",fontFamily:"var(--mono)"}}>✗ FAIL</span>
                        <span style={{fontSize:11,color:"var(--t3)"}}>Test case {firstFail+1} of {funcResults.length}</span>
                        <span style={{fontSize:11,color:"var(--amber)",marginLeft:"auto"}}>Fix this to reveal next</span>
                      </div>
                      {/* Input row — full width */}
                      <div style={{marginBottom:8}}>
                        <p style={{fontSize:10,color:"var(--t3)",marginBottom:3}}>Input</p>
                        <pre style={{fontSize:12,fontFamily:"var(--mono)",color:"var(--t2)",margin:0,whiteSpace:"pre-wrap",wordBreak:"break-all",background:"var(--bg3)",padding:"6px 10px",borderRadius:"var(--r-sm)",border:"1px solid var(--border)"}}>{funcResults[firstFail].input}</pre>
                      </div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                        {[["Expected",funcResults[firstFail].expected,"var(--cyan)"],["Got",funcResults[firstFail].error||funcResults[firstFail].actual||"(no output)","var(--red)"]].map(([l,v,c])=>(
                          <div key={l}>
                            <p style={{fontSize:10,color:"var(--t3)",marginBottom:3}}>{l}</p>
                            <pre style={{fontSize:12,fontFamily:"var(--mono)",color:c,margin:0,whiteSpace:"pre-wrap",wordBreak:"break-all"}}>{v}</pre>
                          </div>
                        ))}
                      </div>
                    </div>
                    {funcResults.slice(firstFail+1).filter(r=>!r.passed).length>0&&(
                      <p style={{fontSize:11,color:"var(--t3)",textAlign:"center",fontFamily:"var(--mono)"}}>
                        + {funcResults.slice(firstFail+1).filter(r=>!r.passed).length} more failing — fix test {firstFail+1} first
                      </p>
                    )}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
