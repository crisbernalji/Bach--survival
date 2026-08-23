const KEY="bach-survival-v1";
const subjectsDefault=[
 {name:"Matemáticas",value:71},{name:"Física",value:54},{name:"Química",value:82},
 {name:"Lengua",value:68},{name:"Filosofía",value:91}
];
const seed={
 tasks:[
  {id:1,title:"Repasar fórmulas de Física",subject:"Física",date:today(),minutes:35,done:false,priority:3},
  {id:2,title:"5 problemas de derivadas",subject:"Matemáticas",date:today(),minutes:45,done:false,priority:2},
  {id:3,title:"Repasar Platón",subject:"Filosofía",date:today(),minutes:25,done:true,priority:1}
 ],
 exams:[
  {id:1,subject:"Física",date:addDays(6),topics:6,difficulty:4},
  {id:2,subject:"Química",date:addDays(11),topics:5,difficulty:3},
  {id:3,subject:"Matemáticas",date:addDays(16),topics:8,difficulty:4}
 ],
 progress:subjectsDefault,
 holes:["Movimiento armónico simple","Derivadas trigonométricas","Aristóteles: causas"]
};
let state=JSON.parse(localStorage.getItem(KEY)||"null")||seed;
let currentFilter="all";

function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function today(){return new Date().toISOString().slice(0,10)}
function addDays(n){let d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}
function fmt(d){return new Date(d+"T12:00").toLocaleDateString("es-ES",{day:"numeric",month:"short"})}
function daysUntil(d){return Math.ceil((new Date(d+"T12:00")-new Date(today()+"T12:00"))/86400000)}
function esc(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
function qs(s){return document.querySelector(s)}

function render(){
 qs("#todayLabel").textContent=new Date().toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"});
 const pending=state.tasks.filter(t=>!t.done).length;
 const completed=state.tasks.filter(t=>t.done).length;
 const near=state.exams.filter(e=>daysUntil(e.date)<=7).length;
 let score=Math.max(18,Math.min(98,78 + completed*4 - pending*5 - near*4));
 qs("#survivalScore").textContent=score+"%";qs("#survivalBar").style.width=score+"%";
 qs("#survivalText").textContent=score>72?"Controlado":score>48?"Se empieza a complicar":score>30?"Houston, tenemos un problema":"ESTUDIA, CRIATURA";
 renderNext();renderExams();renderProgress();renderTasks();renderExamList();renderProgressPage();renderHoles();
}
function renderNext(){
 const candidates=state.tasks.filter(t=>!t.done).sort((a,b)=>priorityScore(b)-priorityScore(a));
 const t=candidates[0];
 qs("#nextTitle").textContent=t?t.title:"No tienes tareas pendientes 🎉";
 qs("#nextMeta").textContent=t?`${t.subject} · ${t.minutes} min · ${t.date===today()?"Hoy":fmt(t.date)}`:"Has conseguido algo que los humanos consideran legendario.";
 qs("#nextPriority").textContent=t?["","Normal","Alta","MUY ALTA"][t.priority||1]:"—";
 qs("#startFocus").onclick=()=>t?focusSession(t):null;
}
function priorityScore(t){return (t.priority||1)*10+(t.date===today()?20:Math.max(0,7-daysUntil(t.date)))}
function renderExams(){
 const el=qs("#examPreview");const arr=[...state.exams].sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
 el.innerHTML=arr.length?arr.map(e=>`<div class="item item-row"><div class="item-main"><strong>${esc(e.subject)}</strong><small>${fmt(e.date)} · ${daysUntil(e.date)} días · ${e.topics} temas</small></div><span class="pill">★${e.difficulty}</span></div>`).join(""):`<div class="empty">No hay exámenes. El vacío administrativo, por una vez, juega a tu favor.</div>`;
}
function renderProgress(){
 const el=qs("#progressPreview");el.innerHTML=state.progress.slice(0,4).map(s=>`<div class="item"><div class="section-head"><strong>${esc(s.name)}</strong><span class="muted">${s.value}%</span></div><div class="progress-line"><i style="width:${s.value}%"></i></div></div>`).join("");
}
function renderTasks(){
 let arr=[...state.tasks];
 if(currentFilter==="today")arr=arr.filter(t=>t.date===today());
 if(currentFilter==="pending")arr=arr.filter(t=>!t.done);
 if(currentFilter==="done")arr=arr.filter(t=>t.done);
 arr.sort((a,b)=>Number(a.done)-Number(b.done)||priorityScore(b)-priorityScore(a));
 qs("#taskList").innerHTML=arr.length?arr.map(t=>`<div class="item item-row"><button class="check ${t.done?"done":""}" data-task="${t.id}">${t.done?"✓":""}</button><div class="item-main"><strong>${esc(t.title)}</strong><small>${esc(t.subject)} · ${t.minutes} min · ${fmt(t.date)}</small></div><span class="pill">${["","normal","alta","MUY ALTA"][t.priority||1]}</span></div>`).join(""):`<div class="empty">No hay nada aquí.</div>`;
 document.querySelectorAll("[data-task]").forEach(b=>b.onclick=()=>{let t=state.tasks.find(x=>x.id==b.dataset.task);t.done=!t.done;save();render()});
}
function renderExamList(){
 qs("#examList").innerHTML=state.exams.length?state.exams.sort((a,b)=>a.date.localeCompare(b.date)).map(e=>`<div class="item"><div class="section-head"><div><strong>${esc(e.subject)}</strong><div class="days">${fmt(e.date)} · ${daysUntil(e.date)} días</div></div><span class="pill">★${e.difficulty}</span></div><div class="muted">${e.topics} temas · dificultad ${e.difficulty}/5</div></div>`).join(""):`<div class="empty">Añade tu primer examen.</div>`;
}
function renderProgressPage(){
 qs("#progressList").innerHTML=state.progress.map(s=>`<div class="item"><div class="section-head"><strong>${esc(s.name)}</strong><span>${s.value}%</span></div><div class="progress-line"><i style="width:${s.value}%"></i></div></div>`).join("");
}
function renderHoles(){qs("#holesList").innerHTML=state.holes.length?state.holes.map((h,i)=>`<span class="chip">${esc(h)} <b data-hole="${i}" style="cursor:pointer">×</b></span>`).join(""):`<span class="muted">Milagrosamente, ningún agujero negro.</span>`;document.querySelectorAll("[data-hole]").forEach(x=>x.onclick=()=>{state.holes.splice(+x.dataset.hole,1);save();render()})}

function openModal(html){qs("#modalContent").innerHTML=html;qs("#modal").classList.remove("hidden")}
function closeModal(){qs("#modal").classList.add("hidden")}
qs("#closeModal").onclick=closeModal;qs("#modal").onclick=e=>{if(e.target.id==="modal")closeModal()};

function addTaskModal(){
 openModal(`<p class="eyebrow">NUEVA TAREA</p><h2>Añadir estudio</h2><form class="form" id="taskForm">
 <label>Tarea<input required name="title" placeholder="Ej. Problemas de cinemática"></label>
 <label>Asignatura<input required name="subject" placeholder="Física"></label>
 <label>Fecha<input required type="date" name="date" value="${today()}"></label>
 <label>Minutos<input required type="number" name="minutes" value="30" min="5" max="300"></label>
 <label>Prioridad<select name="priority"><option value="1">Normal</option><option value="2">Alta</option><option value="3">MUY ALTA</option></select></label>
 <button class="primary" type="submit">Guardar tarea</button></form>`);
 qs("#taskForm").onsubmit=e=>{e.preventDefault();let f=new FormData(e.target);state.tasks.push({id:Date.now(),title:f.get("title"),subject:f.get("subject"),date:f.get("date"),minutes:+f.get("minutes"),priority:+f.get("priority"),done:false});save();closeModal();render()}
}
function addExamModal(){
 openModal(`<p class="eyebrow">NUEVO EXAMEN</p><h2>Que Dios nos ayude.</h2><form class="form" id="examForm">
 <label>Asignatura<input required name="subject" placeholder="Química"></label>
 <label>Fecha<input required type="date" name="date" value="${addDays(7)}"></label>
 <label>Número de temas<input required type="number" name="topics" value="5" min="1"></label>
 <label>Dificultad<select name="difficulty">${[1,2,3,4,5].map(n=>`<option value="${n}">${n}/5</option>`).join("")}</select></label>
 <button class="primary" type="submit">Guardar examen</button></form>`);
 qs("#examForm").onsubmit=e=>{e.preventDefault();let f=new FormData(e.target);state.exams.push({id:Date.now(),subject:f.get("subject"),date:f.get("date"),topics:+f.get("topics"),difficulty:+f.get("difficulty")});save();closeModal();render()}
}
function focusSession(t){
 openModal(`<p class="eyebrow">SESIÓN DE ENFOQUE</p><h2>${esc(t.title)}</h2><p class="muted">${esc(t.subject)} · ${t.minutes} minutos</p><div style="text-align:center;padding:25px 0"><strong id="timer" style="font-size:54px">25:00</strong></div><button class="primary" id="timerBtn">Empezar</button>`);
 let seconds=1500,interval=null;qs("#timerBtn").onclick=()=>{if(interval)return;qs("#timerBtn").textContent="En curso…";interval=setInterval(()=>{seconds--;qs("#timer").textContent=`${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`;if(seconds<=0){clearInterval(interval);qs("#timerBtn").textContent="Sesión terminada ✓";}},1000)}
}
function disaster(){
 const exam=[...state.exams].sort((a,b)=>a.date.localeCompare(b.date)).find(e=>daysUntil(e.date)>=0);
 if(!exam){openModal("<h2>Sin exámenes.</h2><p class='muted'>Esto no es una catástrofe. Es un milagro administrativo.</p>");return}
 const d=daysUntil(exam.date), risk=Math.min(100,Math.round((exam.topics*exam.difficulty*8)/Math.max(1,d)));
 let level=risk>75?"ROJO · ESTUDIA, CRIATURA":risk>50?"NARANJA · Houston, tenemos un problema":risk>30?"AMARILLO · Se complica":"VERDE · Controlado";
 openModal(`<p class="eyebrow">SIMULADOR DE CATÁSTROFE</p><h2>${esc(exam.subject)}</h2><p class="muted">${d} días · ${exam.topics} temas · dificultad ${exam.difficulty}/5</p><div class="card" style="margin-top:18px"><strong>${level}</strong><p class="muted" style="margin-top:8px">Objetivo: ${d<=2?"prioriza ejercicios y errores, no intentes aprenderlo todo de golpe.":d<=5?"divide los temas entre los días disponibles y reserva el último para problemas.":"construye una primera vuelta rápida y después vuelve a los temas difíciles."}</p></div>`);
}
function addHole(){openModal(`<p class="eyebrow">AGUJERO NEGRO</p><h2>¿Qué no te sabes?</h2><form class="form" id="holeForm"><label>Concepto<input required name="hole" placeholder="Ej. Integrales por partes"></label><button class="primary">Añadir</button></form>`);qs("#holeForm").onsubmit=e=>{e.preventDefault();state.holes.push(new FormData(e.target).get("hole"));save();closeModal();render()}}
function nav(view){document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));qs("#"+view).classList.add("active");document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("active",n.dataset.go===view));window.scrollTo({top:0,behavior:"smooth"})}

document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>nav(b.dataset.go));
qs("#addTaskBtn").onclick=addTaskModal;qs("#addExamBtn").onclick=addExamModal;qs("#disasterBtn").onclick=disaster;qs("#addHoleBtn").onclick=addHole;
document.querySelectorAll(".filter").forEach(b=>b.onclick=()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");currentFilter=b.dataset.filter;renderTasks()});
qs("#themeBtn").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("bach-dark",document.body.classList.contains("dark"))};
if(localStorage.getItem("bach-dark")==="true")document.body.classList.add("dark");
render();
