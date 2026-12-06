const API_BASE = window.TROT_API_BASE || "";
const $ = id => document.getElementById(id);

function pick(obj,keys){for(const k of keys)if(obj?.[k]!=null)return obj[k];return null;}
function pmuMeetings(data){const p=data?.programme??data;const v=pick(p,["reunions","meetings"]);return Array.isArray(v)?v:[];}
function pmuCourses(meeting){const v=pick(meeting,["courses","course"]);return Array.isArray(v)?v:[];}
function renderPmuProgramme(data){
  const meetings=pmuMeetings(data);
  if(!meetings.length)return '<p class="hint">Le programme PMU a répondu, mais sa structure n’est pas encore reconnue par l’interface. Les données brutes sont conservées ci-dessous pour diagnostic.</p><pre class="pmu-json">'+esc(JSON.stringify(data.programme,null,2))+'</pre>';
  return meetings.map((m,mi)=>{
    const r=pick(m,["numReunion","numOfficiel","num","numero"])??mi+1;
    const track=pick(m,[" hippodrome","libelle hippodrome","nom hippodrome","hippodrome","lieu"])??"Hippodrome non renseigné";
    return '<article class="race"><h3>R'+esc(r)+' · '+esc(track)+'</h3>'+pmuCourses(m).map((c,ci)=>{
      const n=pick(c,["numOrdre","numCourse","numero","num"])??ci+1;
      const title=pick(c,["libelle","nom","prix","libelleCourt"])??("Course "+n);
      const discipline=pick(c,["discipline","specialite","type"])??"Discipline non renseignée";
      const distance=pick(c,["distance","distanceCourse"]);
      return '<div class="horse"><span class="num">C'+esc(n)+'</span><span>'+esc(title)+' · '+esc(discipline)+(distance?' · '+esc(distance)+' m':'')+'</span><button type="button" class="pmu-course-btn" data-reunion="'+esc(r)+'" data-course="'+esc(n)+'">Partants / arrivée</button></div>';
    }).join("")+'</article>';
  }).join("");
}
async function loadPmuProgramme(){
  const date=$("pmuDate").value;if(!date)return;
  $("pmuLoadBtn").disabled=true;$("pmuLoadBtn").textContent="Interrogation PMU…";
  $("pmuResults").textContent="Chargement du programme PMU…";
  try{
    const res=await fetch(`${API_BASE}/api/pmu/programme?date=${encodeURIComponent(date)}`);
    const data=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(data.detail||"Le service PMU est momentanément indisponible.");
    $("pmuResults").innerHTML=renderPmuProgramme(data);
    $("pmuSource").textContent="Réponse reçue · "+new Date(data.collected_at).toLocaleString("fr-FR");
  }catch(e){$("pmuResults").textContent=e.message;$("pmuSource").textContent="Source indisponible";}
  finally{$("pmuLoadBtn").disabled=false;$("pmuLoadBtn").textContent="Charger le programme PMU gratuit";}
}
async function loadPmuCourse(reunion,course,button){
  button.disabled=true;button.textContent="Chargement…";
  try{
    const date=$("pmuDate").value;
    const res=await fetch(`${API_BASE}/api/pmu/course?date=${encodeURIComponent(date)}&reunion=${encodeURIComponent(reunion)}&course=${encodeURIComponent(course)}`);
    const data=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(data.detail||"Données PMU indisponibles.");
    const box=document.createElement("pre");box.className="pmu-json";box.textContent=JSON.stringify(data,null,2);
    const parent=button.closest(".race");const previous=parent.querySelector(".pmu-course-data");if(previous)previous.remove();
    const wrap=document.createElement("div");wrap.className="pmu-course-data";wrap.appendChild(box);parent.appendChild(wrap);
  }catch(e){const parent=button.closest(".race");const msg=document.createElement("p");msg.className="hint";msg.textContent=e.message;parent.appendChild(msg);}
  finally{button.disabled=false;button.textContent="Partants / arrivée";}
}
\nfunction renderHarnessRace(race){
  const runners=Array.isArray(race.runners)?race.runners:[];
  const ordered=[...runners].sort((a,b)=>(a.place??999)-(b.place??999));
  const rows=ordered.map(r=>{
    const place=r.place==null?"—":r.place;
    const time=r.km_time?esc(r.km_time):"—";
    const odds=r.odds==null?"non fournies":esc(r.odds);
    return '<div class="horse"><span class="num">'+esc(place)+'</span><span><strong>'+esc(r.horse?.name||"Cheval non renseigné")+'</strong> · N° '+esc(r.number??"—")+'<br><small>'+esc(r.driver?.name||"Driver non renseigné")+' · '+esc(r.trainer?.name||"Entraîneur non renseigné")+' · '+time+'/km · cote : '+odds+'</small></span></div>';
  }).join("");
  return '<article class="race"><div class="race-head"><div><h3>'+esc(race.name||("Course "+race.number))+'</h3><p>'+esc(race.racecourse?.name||"Hippodrome non renseigné")+' · '+esc(race.date||"")+' · '+esc(race.distance_m??"—")+' m · '+esc(runners.length)+' chevaux</p></div><span class="pill">Trot</span></div><div class="horse-list">'+rows+'</div></article>';
}
async function loadHarnessResults(){
  const button=$("harnessLoadBtn");button.disabled=true;button.textContent="Récupération…";
  $("harnessResults").textContent="Interrogation de Harness Racing API…";
  try{
    const res=await fetch(`${API_BASE}/api/harness/france/yesterday`);
    const data=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(data.detail||`Erreur Harness API (${res.status})`);
    const races=Array.isArray(data.data?.data)?data.data.data:[];
    $("harnessResults").className="results";
    $("harnessResults").innerHTML=races.length?races.map(renderHarnessRace).join(""):'<p class="empty">Aucun résultat retourné pour la veille.</p>';
    $("harnessStatus").textContent=races.length?`${races.length} course(s) · ${new Date(data.collected_at).toLocaleString("fr-FR")}`:"Aucune course";
  }catch(e){
    $("harnessResults").className="results empty";$("harnessResults").textContent=e.message;
    $("harnessStatus").textContent="Source indisponible";
  }finally{button.disabled=false;button.textContent="Charger les résultats français de la veille";}
}
function esc(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("pmuLoadBtn").addEventListener("click",loadPmuProgramme);
$("harnessLoadBtn").addEventListener("click",loadHarnessResults);
$("pmuResults").addEventListener("click",event=>{const button=event.target.closest(".pmu-course-btn");if(button)loadPmuCourse(button.dataset.reunion,button.dataset.course,button);});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
