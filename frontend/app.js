const API_BASE = window.TROT_API_BASE || ""; // API même origine ; définir TROT_API_BASE si l’API est hébergée ailleurs.
const $ = id => document.getElementById(id);
// Dernière date actuellement documentée par Open PMU.
$("raceDate").max = "2026-10-31";
$("raceDate").value = "2026-10-31";

function esc(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderRace(r){
  const horses=(r.chevaux_details||[]).slice(0,8).map(h=>`<div class="horse"><span class="num">${esc(h.numero??"—")}</span><span>${esc(h.nom||"Nom non fourni")}${h.driver?" · "+esc(h.driver):""}</span></div>`).join("");
  return `<article class="race"><div class="race-head"><div><h3>${esc(r.reunion_course||"Course")} · ${esc(r.prix||"Prix non renseigné")}</h3><p>${esc(r.hippodrome||"Hippodrome inconnu")} · ${esc(r.heure_depart||"Heure inconnue")} · ${r.distance_m?esc(r.distance_m)+" m":"Distance inconnue"}</p></div><span class="pill">${esc(r.discipline||"Discipline inconnue")}</span></div><p>Partants détaillés : ${r.chevaux_details?.length||0} · Arrivée : ${esc((r.arrivee||[]).join(" – ")||"Non renseignée")}</p>${horses?`<div class="horse-list">${horses}</div>`:"<p>Aucun détail individuel disponible.</p>"}</article>`;
}
async function loadResults(){
  const date=$("raceDate").value;if(!date)return;
  $("loadBtn").disabled=true;$("loadBtn").textContent="Récupération en cours…";$("apiStatus").textContent="Connexion…";
  try{
    const params=new URLSearchParams({date,discipline:"trot"});const hippo=$("hippo").value.trim();if(hippo)params.set("hippo",hippo);
    const res=await fetch(`${API_BASE}/api/results?${params}`);const body=await res.text();let data;try{data=body?JSON.parse(body):{};}catch{throw new Error("Le serveur API ne renvoie pas de JSON. Vérifiez le déploiement Cloudflare Worker.");}if(!res.ok)throw new Error(data.detail||`Erreur API (${res.status})`);
    const races=data.courses||[];$("raceCount").textContent=races.length;$("trotCount").textContent=races.filter(r=>String(r.discipline||"").toLowerCase().includes("trot")).length;$("detailCount").textContent=races.reduce((n,r)=>n+(r.chevaux_details||[]).length,0);
    $("results").className="results";$("results").innerHTML=races.length?races.map(renderRace).join(""):'<p class="empty">Aucune course identifiée. Vérifiez la couverture de la source : cela ne prouve pas qu’il n’y avait aucune course.</p>';
    $("apiStatus").textContent="Source répondante";$("sourceLabel").textContent=data.source||"Source historique";
  }catch(e){$("apiStatus").textContent="Erreur API";$("results").innerHTML=`<p class="empty">${esc(e.message)}<br>Le service API est hébergé sur Cloudflare Workers ; aucun backend Python local n'est requis.</p>`;}
  finally{$("loadBtn").disabled=false;$("loadBtn").textContent="Récupérer les résultats historiques";}
}
$("loadBtn").addEventListener("click",loadResults);
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
