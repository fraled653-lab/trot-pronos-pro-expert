
function renderIfceHorseSummary(h){
  const name=h.nom||"Nom non renseigné";
  const year=h.annee_naissance??"—";
  const sex=h.sexe||"—";
  const coat=h.robe||"—";
  const id=h.id||"";
  return '<article class="race ifce-horse"><div class="race-head"><div><h3>'+esc(name)+'</h3><p>'+esc(sex)+' · Né(e) en '+esc(year)+' · Robe : '+esc(coat)+'</p></div><span class="pill">IFCE</span></div><button type="button" class="ifce-detail-btn" data-ifce-id="'+esc(id)+'">Ouvrir la fiche et la généalogie</button></article>';
}
async function loadIfceMeta(){
  try{
    const res=await fetch(`${API_BASE}/api/ifce/meta`);
    const data=await res.json().catch(()=>({}));
    if(res.ok&&data.attribution)$("ifceAttribution").textContent=data.attribution;
  }catch{}
}
async function searchIfceTrotteurs(){
  const name=$("ifceHorseName").value.trim();
  if(name.length<2){$("ifceResults").textContent="Saisissez au moins deux caractères.";return;}
  const button=$("ifceSearchBtn");button.disabled=true;button.textContent="Recherche IFCE…";
  $("ifceResults").textContent="Recherche des Trotteurs Français dans le référentiel public…";
  try{
    const res=await fetch(`${API_BASE}/api/ifce/trotteurs?nom=${encodeURIComponent(name)}&limite=20`);
    const data=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(data.detail||"Recherche IFCE indisponible.");
    const rows=Array.isArray(data.results)?data.results:[];
    $("ifceResults").className="results"+(rows.length?"":" empty");
    $("ifceResults").innerHTML=rows.length?rows.map(renderIfceHorseSummary).join(""):'Aucun Trotteur Français trouvé pour cette recherche.';
    $("ifceStatus").textContent=rows.length?rows.length+" fiche(s) trouvée(s)":"Aucun résultat";
  }catch(e){$("ifceResults").className="results empty";$("ifceResults").textContent=e.message;$("ifceStatus").textContent="Source indisponible";}
  finally{button.disabled=false;button.textContent="Rechercher dans la base IFCE";}
}
async function loadIfceHorse(id,button){
  if(!id)return;
  button.disabled=true;button.textContent="Chargement…";
  try{
    const res=await fetch(`${API_BASE}/api/ifce/trotteur?id=${encodeURIComponent(id)}`);
    const data=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(data.detail||"Fiche IFCE indisponible.");
    const h=data.horse||{};
    const father=h.pere?.nom||"Non renseigné";
    const mother=h.mere?.nom||"Non renseignée";
    const maternal=h.pere_de_mere?.nom||"Non renseigné";
    const info=[
      ["Nom",h.nom], ["Race",h.race], ["Sexe",h.sexe], ["Naissance",h.date_naissance||h.annee_naissance],
      ["Robe",h.robe], ["Père",father], ["Mère",mother], ["Père de mère",maternal],
      ["Filiation",h.filiation_texte]
    ].filter(x=>x[1]!=null&&String(x[1]).trim()!=="");
    const detail=document.createElement("div");detail.className="ifce-detail";
    detail.innerHTML='<h4>Fiche du trotteur</h4><dl>'+info.map(x=>'<div><dt>'+esc(x[0])+'</dt><dd>'+esc(x[1])+'</dd></div>').join("")+'</dl><p class="hint">Fiche consultée le '+esc(new Date(data.collected_at).toLocaleString("fr-FR"))+'</p>';
    const card=button.closest(".ifce-horse");const old=card.querySelector(".ifce-detail");if(old)old.remove();card.appendChild(detail);
    button.textContent="Fiche chargée";
  }catch(e){button.textContent=e.message;}
  finally{button.disabled=false;}
}
\nconst API_BASE = window.TROT_API_BASE || "";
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
$("ifceSearchBtn").addEventListener("click",searchIfceTrotteurs);
$("ifceHorseName").addEventListener("keydown",event=>{if(event.key==="Enter")searchIfceTrotteurs();});
$("ifceResults").addEventListener("click",event=>{const button=event.target.closest(".ifce-detail-btn");if(button)loadIfceHorse(button.dataset.ifceId,button);});
loadIfceMeta();
$("pmuLoadBtn").addEventListener("click",loadPmuProgramme);
$("harnessLoadBtn").addEventListener("click",loadHarnessResults);
$("pmuResults").addEventListener("click",event=>{const button=event.target.closest(".pmu-course-btn");if(button)loadPmuCourse(button.dataset.reunion,button.dataset.course,button);});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
