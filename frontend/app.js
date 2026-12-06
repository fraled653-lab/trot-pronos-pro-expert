const API_BASE = window.TROT_API_BASE || "";
const $ = id => document.getElementById(id);
$("raceDate").max = "2026-10-31";
$("raceDate").value = "2026-10-31";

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
function renderRace(r){
  const horses=(r.chevaux_arrivee_details||[]).slice(0,8).map(h=>`<div class="horse"><span class="num">${esc(h.numero??"—")}</span><span>${esc(h.nom||"Nom non fourni")}${h.driver?" · "+esc(h.driver):""}</span></div>`).join("");
  return `<article class="race"><div class="race-head"><div><h3>${esc(r.reunion_course||"Course")}</h3><p>${esc(r.hippodrome||"Hippodrome inconnu")} · ${esc(r.heure_depart||"Heure inconnue")} · ${r.distance_m?esc(r.distance_m)+" m":"Distance inconnue"}</p></div><span class="pill">${esc(r.discipline||"Discipline inconnue")}</span></div><p>Partants annoncés : ${esc(r.nombre_partants??"non renseigné")} · Chevaux avec détails disponibles : ${r.chevaux_arrivee_details?.length||0} · Arrivée : ${esc((r.arrivee||[]).join(" – ")||"Non renseignée")}</p>${horses?`<div class="horse-list"><p class="hint">Détails disponibles dans les données d'arrivée — ce bloc ne constitue pas la liste complète des partants.</p>${horses}</div>`:"<p>Aucun détail individuel disponible pour cette course.</p>"}</article>`;
}
async function loadResults(){
  const date=$("raceDate").value;if(!date)return;
  $("loadBtn").disabled=true;$("loadBtn").textContent="Récupération en cours…";$("apiStatus").textContent="Connexion…";
  try{
    const params=new URLSearchParams({date,discipline:"trot"});const hippo=$("hippo").value.trim();if(hippo)params.set("hippo",hippo);
    const res=await fetch(`${API_BASE}/api/results?${params}`);const body=await res.text();let data;try{data=body?JSON.parse(body):{};}catch{throw new Error("Le serveur API ne renvoie pas de JSON. Vérifiez le déploiement Cloudflare Worker.");}if(!res.ok){
      if(data.max_date){ throw new Error(`Open PMU ne couvre que les archives jusqu’au ${data.max_date}. Pour les courses récentes, utilisez « Charger les résultats français de la veille » (Harness Racing) ou le programme PMU. Aucun backend Python n’est nécessaire.`); }
      if(data.upstream_status===429){
        const retry=res.headers.get("Retry-After")||data.retry_after;
        const wait=retry?(/^\\d+$/.test(retry)?`Attends environ ${retry} seconde(s) avant de réessayer.`:`Réessaie après : ${retry}.`):"Attends quelques minutes avant un nouvel essai.";
        throw new Error(`${data.detail||"La source limite les requêtes."} ${wait} Aucun backend Python à démarrer.`);
      }
      throw new Error(data.detail||`Erreur API (${res.status})`);
    }
    const races=data.courses||[];$("raceCount").textContent=races.length;$("trotCount").textContent=races.filter(r=>String(r.discipline||"").toLowerCase().includes("trot")).length;$("detailCount").textContent=races.reduce((n,r)=>n+(r.chevaux_arrivee_details||[]).length,0);
    $("results").className="results";$("results").innerHTML=races.length?races.map(renderRace).join(""):'<p class="empty">Aucune course identifiée. Vérifiez la couverture de la source : cela ne prouve pas qu’il n’y avait aucune course.</p>';
    $("apiStatus").textContent="Source répondante";$("sourceLabel").textContent=data.source||"Source historique";
  }catch(e){$("apiStatus").textContent="Erreur API";$("results").innerHTML=`<p class="empty">${esc(e.message)}<br>Le service API est hébergé sur Cloudflare Workers ; aucun backend Python local n'est requis.</p>`;}
  finally{$("loadBtn").disabled=false;$("loadBtn").textContent="Récupérer les résultats historiques";}
}
$("loadBtn").addEventListener("click",loadResults);
$("pmuLoadBtn").addEventListener("click",loadPmuProgramme);
$("harnessLoadBtn").addEventListener("click",loadHarnessResults);
$("pmuResults").addEventListener("click",event=>{const button=event.target.closest(".pmu-course-btn");if(button)loadPmuCourse(button.dataset.reunion,button.dataset.course,button);});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
