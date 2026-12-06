const IFCE_API_BASE = "https://api-equides.org";

const PAGE = String.raw`<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#102b25">
<title>Référentiel des Trotteurs Français — IFCE</title>
<style>
:root{color-scheme:dark;--bg:#0b1714;--panel:#13241f;--line:#294039;--text:#edf5ef;--muted:#9aaca3;--green:#80d2a4}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.5 system-ui,-apple-system,sans-serif}
main{max-width:680px;margin:0 auto;padding:24px 16px 48px}
header{padding:18px 0 24px;border-bottom:1px solid var(--line);margin-bottom:22px}
header small{color:var(--green);font-weight:700;letter-spacing:1.5px}
h1{font-size:clamp(27px,7vw,38px);line-height:1.12;margin:9px 0}
p{color:var(--muted)}.panel{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:18px}
label{display:block;margin:10px 0 6px;font-size:14px}
input{width:100%;padding:14px;border:1px solid var(--line);border-radius:10px;background:#0c1915;color:var(--text);font:inherit}
button{width:100%;padding:14px;margin-top:12px;border:0;border-radius:10px;background:var(--green);color:#092016;font:inherit;font-weight:750}
button:disabled{opacity:.55}
#status{font-size:13px;margin:14px 0}
.result{border-top:1px solid var(--line);padding:14px 0}
.result h3{margin:0 0 4px;font-size:17px}
.meta{font-size:13px;color:var(--muted);margin:0}
.detail{margin-top:12px;padding:12px;background:#0c1915;border-radius:10px}
dl{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0}
dt{font-size:11px;color:var(--muted)}dd{margin:0;font-size:14px;overflow-wrap:anywhere}
.source{font-size:12px;margin-top:22px}
</style>
</head>
<body><main>
<header><small>IFCE · SIRE</small><h1>Référentiel des Trotteurs Français</h1><p>Rechercher un cheval et consulter sa fiche d'identité et sa généalogie lorsqu'elles sont disponibles.</p></header>
<section class="panel">
<label for="horseName">Nom du trotteur</label>
<input id="horseName" type="search" minlength="2" maxlength="60" placeholder="Nom du cheval (2 caractères minimum)">
<button id="searchBtn" type="button">Rechercher</button>
<div id="status" role="status">Saisissez le nom d'un Trotteur Français.</div>
<div id="results"></div>
</section>
<p class="source" id="source">Source des fiches : IFCE / SIRE via l'API Équidés (service indépendant). Données consultées à la demande ; date d'extraction affichée lorsque disponible. Cette base d'identité ne contient pas l'historique des courses.</p>
</main>
<script>
(function(){
const input=document.getElementById("horseName");
const button=document.getElementById("searchBtn");
const status=document.getElementById("status");
const results=document.getElementById("results");
const source=document.getElementById("source");
function node(tag,text,className){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;}
function addField(dl,label,value){if(value===null||value===undefined||String(value).trim()==="")return;const wrap=document.createElement("div");wrap.appendChild(node("dt",label));wrap.appendChild(node("dd",String(value)));dl.appendChild(wrap);}
async function loadMeta(){try{const r=await fetch("/api/ifce/meta");const d=await r.json();if(r.ok&&d.attribution)source.textContent=d.attribution+" Les fiches ne contiennent pas l'historique des courses.";}catch(e){}}
async function search(){
const name=input.value.trim();if(name.length<2){status.textContent="Saisissez au moins deux caractères.";return;}
button.disabled=true;button.textContent="Recherche…";status.textContent="Recherche dans le référentiel IFCE…";results.replaceChildren();
try{
const r=await fetch("/api/ifce/trotteurs?nom="+encodeURIComponent(name)+"&limite=20");
const d=await r.json();if(!r.ok)throw new Error(d.detail||"La recherche IFCE a échoué.");
const rows=Array.isArray(d.results)?d.results:[];
status.textContent=rows.length?rows.length+" fiche(s) trouvée(s).":"Aucun Trotteur Français trouvé.";
rows.forEach(function(h){
const card=node("article",undefined,"result");
card.appendChild(node("h3",h.nom||"Nom non renseigné"));
card.appendChild(node("p",(h.sexe||"Sexe non renseigné")+" · Naissance : "+(h.annee_naissance||"non renseignée")+" · Robe : "+(h.robe||"non renseignée"),"meta"));
const detailBtn=node("button","Afficher la fiche et la généalogie");detailBtn.type="button";detailBtn.style.background="#294039";detailBtn.style.color="#edf5ef";card.appendChild(detailBtn);
detailBtn.addEventListener("click",async function(){
if(!h.id){status.textContent="Identifiant IFCE absent pour cette fiche.";return;}
detailBtn.disabled=true;detailBtn.textContent="Chargement…";
try{
const fr=await fetch("/api/ifce/trotteur?id="+encodeURIComponent(h.id));const fd=await fr.json();if(!fr.ok)throw new Error(fd.detail||"Fiche indisponible.");
const x=fd.horse||{};const box=node("div",undefined,"detail");const dl=document.createElement("dl");
addField(dl,"Nom",x.nom);addField(dl,"Race",x.race);addField(dl,"Sexe",x.sexe);addField(dl,"Naissance",x.date_naissance||x.annee_naissance);addField(dl,"Robe",x.robe);addField(dl,"Père",x.pere&&x.pere.nom);addField(dl,"Mère",x.mere&&x.mere.nom);addField(dl,"Père de mère",x.pere_de_mere&&x.pere_de_mere.nom);addField(dl,"Filiation",x.filiation_texte);
box.appendChild(dl);box.appendChild(node("p","Fiche consultée le "+new Date(fd.collected_at).toLocaleString("fr-FR"),"meta"));
const old=card.querySelector(".detail");if(old)old.remove();card.appendChild(box);detailBtn.textContent="Fiche chargée";
}catch(e){detailBtn.textContent=e.message;}finally{detailBtn.disabled=false;}
});
results.appendChild(card);
});
}catch(e){status.textContent=e.message;}finally{button.disabled=false;button.textContent="Rechercher";}
}
button.addEventListener("click",search);
input.addEventListener("keydown",function(e){if(e.key==="Enter")search();});
loadMeta();
})();
</script>
</body></html>`;

function json(data,status=200,headers={}) {
  return new Response(JSON.stringify(data),{
    status,
    headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...headers}
  });
}

export default {
  async fetch(request) {
    const url=new URL(request.url);
    if(url.pathname==="/health") return json({status:"ok",service:"ifce-trotteurs"});
    if(url.pathname==="/api/ifce/meta") {
      try {
        const response=await fetch(IFCE_API_BASE+"/v1/meta",{headers:{accept:"application/json"}});
        const payload=await response.json().catch(()=>null);
        if(!response.ok||!payload) return json({detail:"Métadonnées IFCE indisponibles.",upstream_status:response.status},502);
        return json({
          source:"IFCE — fiches publiques SIRE via API Équidés",
          attribution:"Source : IFCE, fiches publiques infochevaux.ifce.fr ; extraction "+(payload.ingere_le||"date non communiquée")+" via l'API Équidés (service indépendant).",
          meta:payload
        },200,{"cache-control":"public, max-age=3600"});
      } catch(error) {
        return json({detail:"Impossible de joindre les métadonnées IFCE.",reason:String(error)},502);
      }
    }
    if(url.pathname==="/api/ifce/trotteurs") {
      const nom=(url.searchParams.get("nom")||"").trim().slice(0,60);
      const limite=Math.min(30,Math.max(1,Number(url.searchParams.get("limite")||20)));
      if(nom.length<2) return json({detail:"Saisissez au moins 2 caractères du nom du trotteur."},400);
      try {
        const query=new URLSearchParams({nom,race:"Trotteur Français",tri:"-annee",limite:String(limite)});
        const response=await fetch(IFCE_API_BASE+"/v1/equides?"+query.toString(),{headers:{accept:"application/json"}});
        const payload=await response.json().catch(()=>null);
        if(!response.ok||!payload) return json({detail:"La base IFCE n'a pas répondu correctement.",upstream_status:response.status},502);
        return json({
          source:"IFCE — fiches publiques SIRE via API Équidés",
          race:"Trotteur Français",
          query:nom,
          collected_at:new Date().toISOString(),
          results:Array.isArray(payload.donnees)?payload.donnees:[],
          count:Array.isArray(payload.donnees)?payload.donnees.length:0
        },200,{"cache-control":"public, max-age=3600"});
      } catch(error) {
        return json({detail:"Impossible de joindre la base IFCE.",reason:String(error)},502);
      }
    }
    if(url.pathname==="/api/ifce/trotteur") {
      const id=(url.searchParams.get("id")||"").trim();
      if(!/^[A-Za-z0-9_-]{6,80}$/.test(id)) return json({detail:"Identifiant IFCE invalide."},400);
      try {
        const response=await fetch(IFCE_API_BASE+"/v1/equides/"+encodeURIComponent(id),{headers:{accept:"application/json"}});
        const payload=await response.json().catch(()=>null);
        if(!response.ok||!payload) return json({detail:"Fiche IFCE indisponible.",upstream_status:response.status},response.status===404?404:502);
        return json({source:"IFCE — fiche publique SIRE via API Équidés",collected_at:new Date().toISOString(),horse:payload},200,{"cache-control":"public, max-age=3600"});
      } catch(error) {
        return json({detail:"Impossible de joindre la fiche IFCE.",reason:String(error)},502);
      }
    }
    if(url.pathname.startsWith("/api/")) return json({detail:"Route API inconnue"},404);
    return new Response(PAGE,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
  }
};