const OPEN_PMU_URL = "https://open-pmu-api.vercel.app/api/arrivees";

function first(obj, ...keys) {
  for (const key of keys) if (obj?.[key] != null) return obj[key];
  return null;
}
function normalizeRace(raw) {
  const runnersRaw = first(raw, "participants", "partants", "chevaux", "chevaux_details");
  const runners = Array.isArray(runnersRaw) ? runnersRaw.filter(x => x && typeof x === "object").map(item => ({
    numero: first(item, "numero", "num", "number"),
    nom: first(item, "nom", "cheval", "name"),
    driver: first(item, "driver", "driver_nom", "jockey"),
    entraineur: first(item, "entraineur", "trainer"),
    arrivee: first(item, "place", "position", "arrivee"),
    disqualifie: Boolean(first(item, "disqualifie", "disqualified")),
    raw: item
  })) : [];
  return {
    reunion: first(raw, "reunion", "reunion_numero", "R"),
    course: first(raw, "course", "course_numero", "C"),
    reunion_course: first(raw, "nom", "libelle", "prix", "nom_prix"),
    hippodrome: first(raw, "hippodrome", "lieu", "racecourse"),
    heure_depart: first(raw, "heure", "heure_depart", "start_time"),
    distance_m: first(raw, "distance", "distance_m"),
    discipline: first(raw, "discipline", "specialite"),
    nombre_partants: runners.length || first(raw, "nombre_partants", "partants"),
    arrivee: first(raw, "arrivee", "ordre_arrivee", "ordre"),
    chevaux_details: runners,
    raw
  };
}
function json(data, status=200) {
  return new Response(JSON.stringify(data), {status, headers: {
    "content-type":"application/json; charset=utf-8",
    "cache-control":"no-store",
    "access-control-allow-origin":"*"
  }});
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, {headers:{
      "access-control-allow-origin":"*",
      "access-control-allow-methods":"GET, OPTIONS",
      "access-control-allow-headers":"Content-Type"
    }});
    if (url.pathname === "/health") return json({status:"ok",service:"trot-pronos-pro-expert-worker"});
    if (url.pathname === "/api/results") {
      const date = url.searchParams.get("date");
      if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({detail:"Paramètre date requis au format YYYY-MM-DD"},400);
      const params = new URLSearchParams({date: date.slice(5,7)+"/"+date.slice(8,10)+"/"+date.slice(0,4)});
      const hippo = url.searchParams.get("hippo");
      if (hippo) params.set("hippodrome", hippo);
      try {
        const response = await fetch(OPEN_PMU_URL+"?"+params.toString(), {headers:{"accept":"application/json"}});
        if (!response.ok) return json({detail:"Source historique Open PMU indisponible", upstream_status:response.status},502);
        const payload = await response.json();
        const rawRaces = Array.isArray(payload) ? payload : first(payload,"courses","arrivees","results","data") || [];
        let races = rawRaces.filter(x=>x && typeof x==="object").map(normalizeRace);
        if (url.searchParams.get("discipline")==="trot") races = races.filter(r=>!r.discipline || String(r.discipline).toLowerCase().includes("trot"));
        return json({
          date, source:"Open PMU API (résultats historiques, disponibilité non garantie)",
          collected_at:new Date().toISOString(), is_future_entries_feed:false,
          count:races.length, courses:races,
          warning:"Les résultats historiques ne fournissent pas nécessairement les partants futurs."
        });
      } catch (error) {
        return json({detail:"Impossible de lire la source historique", reason:String(error)},502);
      }
    }
    if (url.pathname.startsWith("/api/")) return json({detail:"Route API inconnue"},404);
    return env.ASSETS.fetch(request);
  }
};
