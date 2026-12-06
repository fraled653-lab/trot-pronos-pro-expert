const PMU_BASE = "https://online.turfinfo.api.pmu.fr/rest/client/1";
const HARNESS_API_BASE = "https://api.harnessracingapi.com/v1";
const IFCE_API_BASE = "https://api-equides.org";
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
function json(data,status=200,extraHeaders={}){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...extraHeaders}});}
export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    if(url.pathname==="/health") return json({status:"ok",service:"trot-pronos-pro-expert-worker"});
    if(url.pathname==="/api/ifce/meta") {
      try {
        const response=await fetch(IFCE_API_BASE+"/v1/meta",{headers:{"accept":"application/json"}});
        const payload=await response.json().catch(()=>null);
        if(!response.ok||!payload) return json({detail:"Métadonnées IFCE indisponibles.",upstream_status:response.status},502);
        return json({
          source:"IFCE — fiches publiques SIRE via API Équidés",
          attribution:"Source : IFCE, fiches publiques d'infochevaux.ifce.fr, extraction du "+(payload.ingere_le||"date non communiquée")+" via API Équidés (service indépendant).",
          meta:payload
        },200,{"cache-control":"public, max-age=3600"});
      } catch(error) { return json({detail:"Impossible de joindre les métadonnées IFCE.",reason:String(error)},502); }
    }
    if(url.pathname==="/api/ifce/trotteurs") {
      const nom=(url.searchParams.get("nom")||"").trim().slice(0,60);
      const limite=Math.min(30,Math.max(1,Number(url.searchParams.get("limite")||20)));
      if(nom.length<2) return json({detail:"Saisissez au moins 2 caractères du nom du trotteur."},400);
      try {
        const query=new URLSearchParams({nom,race:"Trotteur Français",tri:"-annee",limite:String(limite)});
        const response=await fetch(IFCE_API_BASE+"/v1/equides?"+query.toString(),{headers:{"accept":"application/json"}});
        const payload=await response.json().catch(()=>null);
        if(!response.ok||!payload) return json({detail:"La base IFCE n'a pas répondu correctement.",upstream_status:response.status},502);
        return json({
          source:"IFCE — fiches publiques SIRE via API Équidés",
          race:"Trotteur Français",
          query:nom,
          collected_at:new Date().toISOString(),
          results:Array.isArray(payload.donnees)?payload.donnees:[],
          count:Array.isArray(payload.donnees)?payload.donnees.length:0,
          upstream:payload
        },200,{"cache-control":"public, max-age=3600"});
      } catch(error) { return json({detail:"Impossible de joindre la base IFCE.",reason:String(error)},502); }
    }
    if(url.pathname==="/api/ifce/trotteur") {
      const id=(url.searchParams.get("id")||"").trim();
      if(!/^[A-Za-z0-9_-]{6,80}$/.test(id)) return json({detail:"Identifiant IFCE invalide."},400);
      try {
        const response=await fetch(IFCE_API_BASE+"/v1/equides/"+encodeURIComponent(id),{headers:{"accept":"application/json"}});
        const payload=await response.json().catch(()=>null);
        if(!response.ok||!payload) return json({detail:"Fiche IFCE indisponible.",upstream_status:response.status},response.status===404?404:502);
        return json({
          source:"IFCE — fiche publique SIRE via API Équidés",
          collected_at:new Date().toISOString(),
          horse:payload
        },200,{"cache-control":"public, max-age=3600"});
      } catch(error) { return json({detail:"Impossible de joindre la fiche IFCE.",reason:String(error)},502); }
    }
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
    if(url.pathname.startsWith("/api/")) return json({detail:"Route API inconnue"},404);
    if(!env.ASSETS || typeof env.ASSETS.fetch!=="function") {
      return json({
        detail:"Le binding Cloudflare ASSETS est absent ou mal configuré.",
        fix:"Dans Cloudflare > Workers & Pages > trot-pronos-pro-expert > Settings > Bindings, ajoutez un binding de type Assets nommé ASSETS et reliez-le au dossier frontend, puis redéployez."
      },503);
    }
    return env.ASSETS.fetch(request);
  }
};
