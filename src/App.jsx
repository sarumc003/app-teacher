import React, {useEffect, useState} from "react";

/*
Single-file React App for CodeSandbox preview.
Theme: Modern Blue (option 1)
Author credit in footer preserved.
Mock API in-memory for demo purposes.
*/

const mock = (() => {
  const teachers = {
    T001:{id:'T001',password:'pass123',name:'Mr. Karan',subjects:['Math'],classes:['10A'],personal:{phone:'0771234567',address:'Tharumapuram'},leaves:[]},
    T002:{id:'T002',password:'pass123',name:'Ms. Rani',subjects:['English'],classes:['9B'],personal:{phone:'0779876543',address:'Near Lake'},leaves:[]}
  };
  const admin = {id:'admin',password:'admin@123'};
  const events = [{id:1,title:'Sports Day',date:'2025-12-05'}];
  let leaves = []; let lid=1;
  const delay = ms => new Promise(r=>setTimeout(r,ms));
  return {
    login: async ({role,id,password})=>{
      await delay(200);
      if(role==='teacher'){ const t=teachers[id]; if(t && t.password===password) return {ok:true,user:{...t,role:'teacher'}} }
      if(role==='student'){ if(id && id.startsWith('C')) return {ok:true,user:{classId:id,role:'student'}} }
      if(role==='admin'){ if(id===admin.id && password===admin.password) return {ok:true,user:{id:'admin',role:'admin'}} }
      return {ok:false,error:'Invalid credentials'}
    },
    registerTeacher: async (payload)=>{ await delay(200); teachers[payload.id]= {...payload,leaves:[]}; return {ok:true} },
    submitLeave: async (payload)=>{ await delay(200); const rec={id:lid++,...payload,status:'pending',createdAt:new Date().toISOString()}; leaves.push(rec); if(teachers[payload.teacherId]) teachers[payload.teacherId].leaves.push(rec); return {ok:true,leave:rec} },
    pendingLeaves: async ()=>{ await delay(100); return leaves.filter(l=>l.status==='pending') },
    updateLeave: async (id,status) => { await delay(100); const l=leaves.find(x=>x.id===id); if(l){l.status=status;return {ok:true}} return {ok:false} },
    stats: async (teacherId)=>{ await delay(80); const t=teachers[teacherId]; const allowed=20; const used = t? t.leaves.length:0; const byType={}; (t?t.leaves:[]).forEach(l=>byType[l.type]=(byType[l.type]||0)+1); return {totalAllowed:allowed,used,byType} },
    todayMaterials: async (classId)=>{ await delay(120); return {notes:[{subject:'Math',title:'Algebra Notes',link:'#'}],materials:[{subject:'Science',title:'Chapter 5 PDF',link:'#'}]} },
    events: async ()=>{ await delay(60); return events },
    createEvent: async (ev)=>{ await delay(80); events.push({...ev,id:events.length+1}); return {ok:true} },
    listTeachers: async ()=>{ await delay(80); return Object.values(teachers) }
  }
})();

function App(){
  const [role,setRole]=useState('student');
  const [id,setId]=useState('');
  const [pwd,setPwd]=useState('');
  const [user,setUser]=useState(null);
  const [events,setEvents]=useState([]);
  const [teachers,setTeachers]=useState([]);

  useEffect(()=>{ load(); },[]);
  async function load(){ setEvents(await mock.events()); setTeachers(await mock.listTeachers()) }

  async function handleLogin(e){
    e.preventDefault();
    const res = await mock.login({role,id,password:pwd});
    if(!res.ok) return alert(res.error||'Login failed');
    setUser(res.user);
    setPwd('');
  }
  function logout(){ setUser(null); setId(''); setPwd(''); setRole('student') }

  return (
    <div className="container">
      <header className="header">
        <div>
          <div className="title">Kn/Tharumapuram Central College</div>
          <div className="subtitle">A modern digital portal for students, teachers and admin</div>
        </div>
        <div className="nav">
          <a href="#events">Events</a>
          <a href="#achievements" style={{marginLeft:12}}>Achievements</a>
          {user ? <button className="btn-muted" onClick={logout} style={{marginLeft:12}}>Logout</button> : <a href="#login" className="btn-muted" style={{marginLeft:12}}>Login</a>}
        </div>
      </header>

      <div className="grid">
        <main>
          {!user && (
            <div className="card">
              <h2 style={{margin:0}}>Welcome</h2>
              <p className="small">Access class notes, submit leave requests, manage reliefs and track achievements.</p>

              <form onSubmit={handleLogin} style={{marginTop:12}}>
                <label className="small">Role</label>
                <div className="form-row">
                  <select className="input" value={role} onChange={e=>setRole(e.target.value)}>
                    <option value="student">Student (Class ID)</option>
                    <option value="teacher">Teacher (ID + Password)</option>
                    <option value="admin">Admin</option>
                  </select>
                  <input className="input" placeholder={role==='student' ? 'e.g. C10A' : 'e.g. T001 or admin'} value={id} onChange={e=>setId(e.target.value)} required />
                  <input className="input" type="password" placeholder={role==='student' ? '(no password)' : 'password'} value={pwd} onChange={e=>setPwd(e.target.value)} />
                </div>
                <div style={{marginTop:10}}>
                  <button className="btn">Login / Continue</button>
                </div>
                <div className="small" style={{marginTop:8}}>Teachers must register and create their profile. Admin can view personal details.</div>
              </form>
            </div>
          )}

          {user && user.role==='student' && <StudentPanel classId={user.classId} />}

          {user && user.role==='teacher' && <TeacherPanel user={user} refresh={()=>mock.listTeachers().then(setTeachers)} />}

          {user && user.role==='admin' && <AdminPanel refreshTeachers={()=>mock.listTeachers().then(setTeachers)} />}

          <div id="achievements" style={{marginTop:14}}>
            <div className="card">
              <h3 style={{margin:0}}>Achievements</h3>
              <p className="small">Student and teacher achievements will appear here. Admin can add new achievements.</p>
              <div style={{display:'flex',gap:10,marginTop:10}}>
                <div className="card" style={{flex:1}}>Student: Math Olympiad - Gold</div>
                <div className="card" style={{flex:1}}>Teacher: Best Teacher Award</div>
              </div>
            </div>
          </div>
        </main>

        <aside>
          <div className="card" id="events">
            <h4 style={{margin:0}}>Upcoming Events</h4>
            <div style={{marginTop:10}}>
              {events.map(ev=>(
                <div key={ev.id} className="list-row">
                  <div>
                    <div style={{fontWeight:700}}>{ev.title}</div>
                    <div className="small">{ev.date}</div>
                  </div>
                  <div className="badge">{new Date(ev.date).toLocaleDateString()}</div>
                </div>
              ))}
            </div>
            <div style={{marginTop:12}} className="small">Teachers: {teachers.length} | Events: {events.length}</div>
          </div>

          <div className="card" style={{marginTop:12}}>
            <h4 style={{margin:0}}>Quick Links</h4>
            <div style={{marginTop:8}}>
              <div className="small">• Admin: approve leaves</div>
              <div className="small">• Teachers: submit leave</div>
              <div className="small">• Students: view notes</div>
            </div>
          </div>
        </aside>
      </div>

      <footer className="footer">
        © Kn/Tharumapuram Central College — <span style={{fontWeight:700}}>developed by s.sarangan (2026 A/L)</span>
      </footer>
    </div>
  );
}

/* Subcomponents */

function StudentPanel({classId}){
  const [data,setData]=useState({notes:[],materials:[]});
  useEffect(()=>{ if(classId) mock.todayMaterials(classId).then(setData) },[classId]);
  return (
    <div className="card" style={{marginTop:12}}>
      <h3>Student Dashboard — Class {classId}</h3>
      <div style={{display:'flex',gap:10,marginTop:10}}>
        <div style={{flex:1}}>
          <div className="small">Today's Notes</div>
          <ul>
            {data.notes.map((n,i)=>(<li key={i}><a href={n.link}>{n.subject} — {n.title}</a></li>))}
            {data.notes.length===0 && <li className="small">No notes uploaded yet.</li>}
          </ul>
        </div>
        <div style={{flex:1}}>
          <div className="small">Materials</div>
          <ul>
            {data.materials.map((m,i)=>(<li key={i}><a href={m.link}>{m.subject} — {m.title}</a></li>))}
            {data.materials.length===0 && <li className="small">No materials uploaded yet.</li>}
          </ul>
        </div>
      </div>
    </div>
  )
}

function TeacherPanel({user,refresh}){
  const [profile,setProfile]=useState(user||{});
  const [form,setForm]=useState({type:'Casual',from:'',to:'',reason:''});
  const [stats,setStats]=useState(null);

  useEffect(()=>{ if(user) mock.stats(user.id).then(setStats) },[user]);

  async function submit(e){
    e.preventDefault();
    const payload={teacherId:user.id,type:form.type,fromDate:form.from,toDate:form.to,reason:form.reason};
    const r = await mock.submitLeave(payload);
    if(r.ok){ alert('Leave submitted'); setForm({type:'Casual',from:'',to:'',reason:''}); mock.stats(user.id).then(setStats); refresh(); }
  }

  return (
    <div className="card" style={{marginTop:12}}>
      <h3>Teacher Dashboard — {profile.name}</h3>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginTop:10}}>
        <div>
          <div className="small">Subjects: {(profile.subjects||[]).join(', ')}</div>
          <div className="small">Classes: {(profile.classes||[]).join(', ')}</div>
          <div className="small" style={{marginTop:8}}>(Only admin can view personal details)</div>
        </div>
        <div>
          <div className="small">Leave Stats</div>
          {stats ? <div className="small">Allowed: {stats.totalAllowed} • Used: {stats.used}</div> : <div className="small">Loading...</div>}
        </div>
      </div>

      <form onSubmit={submit} style={{marginTop:12}}>
        <div className="form-row">
          <select className="input" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
            <option>Casual</option><option>Medical</option><option>Duty</option>
          </select>
          <input className="input" type="date" value={form.from} onChange={e=>setForm({...form,from:e.target.value})} required />
          <input className="input" type="date" value={form.to} onChange={e=>setForm({...form,to:e.target.value})} required />
        </div>
        <div style={{marginTop:8}}>
          <textarea className="input" placeholder="Reason" value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})} />
        </div>
        <div style={{marginTop:8}}>
          <button className="btn">Submit Leave</button>
        </div>
      </form>
    </div>
  )
}

function AdminPanel({refreshTeachers}){
  const [pending,setPending]=useState([]);
  const [teachers,setTeachers]=useState([]);
  useEffect(()=>{ load() },[]);
  async function load(){ setPending(await mock.pendingLeaves()); setTeachers(await mock.listTeachers()) }
  async function decide(id,status){ await mock.updateLeave(id,status); alert('Updated'); load(); refreshTeachers(); }

  return (
    <div className="card" style={{marginTop:12}}>
      <h3>Admin Dashboard</h3>
      <div style={{marginTop:10}}>
        <div className="small">Pending Leaves</div>
        {pending.length===0 && <div className="small">No pending leaves</div>}
        <ul>
          {pending.map(p=>(
            <li key={p.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 0'}}>
              <div>
                <div style={{fontWeight:700}}>{p.teacherId} — {p.type}</div>
                <div className="small">{p.fromDate} to {p.toDate} • {p.reason}</div>
              </div>
              <div style={{display:'flex',gap:6}}>
                <button className="btn" onClick={()=>decide(p.id,'approved')}>Approve</button>
                <button className="btn-muted" onClick={()=>decide(p.id,'rejected')}>Reject</button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div style={{marginTop:12}}>
        <div className="small">Teacher Directory</div>
        <div style={{marginTop:8}}>
          {teachers.map(t=>(
            <div key={t.id} className={ (t.leaves||[]).length>5 ? 'highlight' : '' } style={{padding:8,borderRadius:8,marginBottom:6}}>
              {t.id} — {t.name} — Leaves: {(t.leaves||[]).length}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default App;