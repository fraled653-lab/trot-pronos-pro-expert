const OPEN_PMU_URL = "https://open-pmu-api.vercel.app/api/arrivees";
const PMU_BASE = "https://online.turfinfo.api.pmu.fr/rest/client/1";
const HARNESS_API_BASE = "https://api.harnessracingapi.com/v1";
function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
function pmuDate(value) {
  return value.slice(8, 10) + value.slice(5, 7) + value.slice(0, 4);
}
async function pmuRequest(path) {
  const response = await fetch(PMU_BASE + path, {
    headers: { "accept": "application/json", "user-agent": "TrotPronosProExpert/0.3" }
  });
  const body = await response.text();
  let payload = null;
  try { payload = body ? JSON.parse(body) : null; } catch {}
  return {
    ok: response.ok,
    status: response.status,
    retryAfter: response.headers.get("retry-after"),
    payload,
    raw: payload === null ? body : undefined
  };
}
function first(obj, ...keys) { for (const key of keys) if (obj?.[key] != null) return obj[key]; return null; }
function normalizeRace(raw) {
  const detail = raw.arrivee_details && typeof raw.arrivee_details === "object" ? raw.arrivee_details : {};
  // Open PMU documents these as arrival details, not a complete list of starters.
  const arrivalDetails = Object.entries(detail).map(([number, item]) => ({
    numero:number, nom:first(item,"nom_cheval","nom","cheval"),
    driver:first(item,"nom_jockey","driver","jockey"),
    entraineur:first(item,"nom_entraineur","entraineur","trainer"),
    arrivee:first(item,"position","place"), musique:first(item,"musique"),
    cotes:first(item,"cotes"), gains:first(item,"gains"),
    disqualifie:Boolean(first(item,"disqualifie","disqualified")), raw:item
  }));
  return {
    reunion:first(raw,"r/c","reunion","reunion_numero"),
    course:first(raw,"course","course_numero"),
    reunion_course:first(raw,"prix","nom","libelle"),
    hippodrome:first(raw,"lieu","hippodrome","racecourse"),
    heure_depart:first(raw,"heure_depart","heure","start_time"),
    distance_m:first(raw,"distance","distance_m"),
    discipline:first(raw,"type","discipline","specialite"),
    nombre_partants:first(raw,"partants","nombre_partants"),
    arrivee:first(raw,"arrivee","ordre_arrivee","ordre") || [],
    chevaux_arrivee_details:arrivalDetails, raw
  };
}
function json(data,status=200,extraHeaders={}){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...extraHeaders}});}
export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    if(url.pathname==="/health") return json({status:"ok",service:"trot-pronos-pro-expert-worker"});
    if(url.pathname==="/api/harness/france/yesterday") {
      if(!env.HARNESS_RACING_API_KEY) return json({
        detail:"La clé Harness Racing API n'est pas configurée.",
        setup:"Ajouter HARNESS_RACING_API_KEY comme secret dans les paramètres du Worker Cloudflare."
      },503);
      try {
        const response=await fetch(HARNESS_API_BASE+"/results/yesterday?country=FR",{
          headers:{"accept":"application/json","X-API-Key":env.HARNESS_RACING_API_KEY}
        });
        const body=await response.text();
        let payload=null;
        try { payload=body?JSON.parse(body):null; } catch {}
        if(!response.ok) return json({
          detail:"Harness Racing API a refusé la demande de résultats français.",
          upstream_status:response.status,
          source_message:payload?.message||payload?.error||null,
          retry_after:response.headers.get("retry-after")||null
        },response.status===429?503:502,response.headers.get("retry-after")?{"retry-after":response.headers.get("retry-after")}:{});
        if(payload===null) return json({detail:"Harness Racing API a renvoyé une réponse non JSON."},502);
        return json({
          source:"Harness Racing API",
          country:"FR",
          scope:"Résultats de la veille uniquement — offre gratuite",
          collected_at:new Date().toISOString(),
          data:payload,
          notice:"Données affichées dans l'application selon les conditions du fournisseur. Pas de téléchargement massif, reconstruction d'archive ni redistribution en flux."
        },200,{"cache-control":"public, max-age=900"});
      } catch(error) {
        return json({detail:"Impossible de joindre Harness Racing API.",reason:String(error)},502);
      }
    }
    if(url.pathname==="/api/pmu/programme") {
      const date=url.searchParams.get("date");
      if(!validDate(date)) return json({detail:"Date requise au format YYYY-MM-DD."},400);
      try {
        const result=await pmuRequest("/programme/"+pmuDate(date));
        if(!result.ok) return json({detail:"Le service programme PMU n'a pas répondu correctement.",source:"PMU public",upstream_status:result.status,retry_after:result.retryAfter,source_message:result.payload?.message||null},result.status===429?503:502,result.retryAfter?{"retry-after":result.retryAfter}:{});
        return json({date,source:"API publique PMU — programme",collected_at:new Date().toISOString(),programme:result.payload,warning:"Interface publique non officiellement documentée : disponibilité et format non garantis."});
      } catch(error){return json({detail:"Impossible de joindre le programme PMU.",reason:String(error)},502);}
    }
    if(url.pathname==="/api/pmu/course") {
      const date=url.searchParams.get("date"), reunion=url.searchParams.get("reunion"), course=url.searchParams.get("course");
      if(!validDate(date)||!/^\d{1,2}$/.test(reunion||"")||!/^\d{1,2}$/.test(course||"")) return json({detail:"Paramètres requis : date=YYYY-MM-DD, reunion=1, course=1."},400);
      const base="/programme/"+pmuDate(date)+"/R"+reunion+"/C"+course;
      try {
        const [participants,rapports]=await Promise.all([pmuRequest(base+"/participants"),pmuRequest(base+"/rapports-definitifs")]);
        return json({date,reunion:Number(reunion),course:Number(course),source:"API publique PMU",collected_at:new Date().toISOString(),participants:{available:participants.ok,status:participants.status,data:participants.payload,message:participants.ok?null:"Partants indisponibles auprès du PMU."},resultats:{available:rapports.ok,status:rapports.status,data:rapports.payload,message:rapports.ok?null:"Résultats définitifs pas encore publiés ou indisponibles."},warning:"Les rapports ne sont consultables qu'après publication officielle. Interface publique non officiellement documentée."});
      } catch(error){return json({detail:"Impossible de joindre les données de cette course au PMU.",reason:String(error)},502);}
    }
    if(url.pathname==="/api/results") {
      const date=url.searchParams.get("date");
      if(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({detail:"Paramètre date requis au format YYYY-MM-DD"},400);
      if(date>"2026-10-31") return json({detail:"Date hors couverture : Open PMU publie actuellement des données jusqu'au 31/10/2026.",max_date:"2026-10-31",hint:"Choisissez une date antérieure ou égale au 31 octobre 2026."},400);
      const params=new URLSearchParams({date:date.slice(5,7)+"/"+date.slice(8,10)+"/"+date.slice(0,4)});
      const hippo=url.searchParams.get("hippo"); if(hippo) params.set("hippo",hippo);
      try {
        const response=await fetch(OPEN_PMU_URL+"?"+params.toString(),{headers:{"accept":"application/json"}});
        const body=await response.text();
        if(!response.ok) {
          const retryAfter=response.headers.get("retry-after");
          const limited=response.status===429;
          return json({detail:limited?"Open PMU limite temporairement les requêtes. Respectez le délai indiqué avant un nouvel essai.":"Open PMU a refusé la requête.",upstream_status:response.status,retry_after:retryAfter,hint:"La limitation provient de la source externe, pas du backend Python."},limited?503:502,retryAfter?{"retry-after":retryAfter}:{});
        }
        let payload; try{payload=JSON.parse(body);}catch{return json({detail:"La source Open PMU a renvoyé une réponse non JSON.",upstream_status:response.status},502);}
        if(payload?.error) return json({detail:"La source Open PMU signale une erreur.",source_message:payload.message||null},502);
        const rawRaces=Array.isArray(payload)?payload:first(payload,"message","courses","arrivees","results","data")||[];
        let races=rawRaces.filter(x=>x&&typeof x==="object").map(normalizeRace);
        if(url.searchParams.get("discipline")==="trot") races=races.filter(r=>String(r.discipline||"").toLowerCase().includes("trot"));
        return json({date,source:"Open PMU API (résultats historiques, disponibilité non garantie)",collected_at:new Date().toISOString(),is_future_entries_feed:false,count:races.length,courses:races,warning:"Résultats historiques uniquement. La documentation indique une couverture jusqu'au 31/10/2026. Les détails individuels ne représentent pas nécessairement tous les partants."});
      } catch(error){return json({detail:"Impossible de joindre la source historique Open PMU.",reason:String(error)},502);}
    }
    if(url.pathname.startsWith("/api/")) return json({detail:"Route API inconnue"},404);
    return env.ASSETS.fetch(request);
  }
};
