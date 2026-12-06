const OPEN_PMU_URL = "https://open-pmu-api.vercel.app/api/arrivees";

function first(obj, ...keys) {
  for (const key of keys) if (obj?.[key] != null) return obj[key];
  return null;
}
function normalizeRace(raw) {
  const detail = raw.arrivee_details && typeof raw.arrivee_details === "object" ? raw.arrivee_details : {};
  const runners = Object.entries(detail).map(([number, item]) => ({
    numero: number,
    nom: first(item, "nom_cheval", "nom", "cheval"),
    driver: first(item, "nom_jockey", "driver", "jockey"),
    entraineur: first(item, "nom_entraineur", "entraineur", "trainer"),
    arrivee: first(item, "position", "place"),
    musique: first(item, "musique"),
    cotes: first(item, "cotes"),
    gains: first(item, "gains"),
    disqualifie: Boolean(first(item, "disqualifie", "disqualified")),
    raw: item
  }));
  const arrival = first(raw, "arrivee", "ordre_arrivee", "ordre") || [];
  return {
    reunion: first(raw, "r/c", "reunion", "reunion_numero"),
    course: first(raw, "course", "course_numero"),
    reunion_course: first(raw, "prix", "nom", "libelle"),
    hippodrome: first(raw, "lieu", "hippodrome", "racecourse"),
    heure_depart: first(raw, "heure_depart", "heure", "start_time"),
    distance_m: first(raw, "distance", "distance_m"),
    discipline: first(raw, "type", "discipline", "specialite"),
    nombre_partants: first(raw, "partants", "nombre_partants"),
    arrivee: arrival,
    chevaux_details: runners,
    raw
  };
}
function json(data, status=200) {
  return new Response(JSON.stringify(data), {status, headers: {
    "content-type":"application/json; charset=utf-8",
    "cache-control":"no-store"
  }});
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") return json({status:"ok",service:"trot-pronos-pro-expert-worker"});
    if (url.pathname === "/api/results") {
      const date = url.searchParams.get("date");
      if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({detail:"Paramètre date requis au format YYYY-MM-DD"},400);
      if (date > "2026-10-31") return json({detail:"Date hors couverture : Open PMU publie actuellement des données jusqu'au 31/10/2026.",max_date:"2026-10-31",hint:"Choisissez une date antérieure ou égale au 31 octobre 2026."},400);
      const params = new URLSearchParams({date: date.slice(5,7)+"/"+date.slice(8,10)+"/"+date.slice(0,4)});
      const hippo = url.searchParams.get("hippo");
      if (hippo) params.set("hippo", hippo);
      try {
        const response = await fetch(OPEN_PMU_URL+"?"+params.toString(), {headers:{"accept":"application/json"}});
        const body = await response.text();
        if (!response.ok) return json({
          detail: response.status === 429 ? "Open PMU limite temporairement les requêtes. Réessayez plus tard." : "Open PMU a refusé la requête.",
          upstream_status:response.status,
          hint:"L'API tourne sur Cloudflare Workers ; aucun backend Python local n'est requis. Vérifiez le statut HTTP de la source."
        },502);
        let payload;
        try { payload = JSON.parse(body); } catch {
          return json({detail:"La source Open PMU a renvoyé une réponse non JSON.",upstream_status:response.status},502);
        }
        if (payload?.error) return json({detail:"La source Open PMU signale une erreur.",source_message:payload.message || null},502);
        const rawRaces = Array.isArray(payload) ? payload : first(payload,"message","courses","arrivees","results","data") || [];
        let races = rawRaces.filter(x=>x && typeof x==="object").map(normalizeRace);
        if (url.searchParams.get("discipline")==="trot") races = races.filter(r=>String(r.discipline||"").toLowerCase().includes("trot"));
        return json({
          date, source:"Open PMU API (résultats historiques, disponibilité non garantie)",
          collected_at:new Date().toISOString(), is_future_entries_feed:false,
          count:races.length, courses:races,
          warning:"Résultats historiques uniquement. La documentation de la source indique une couverture jusqu'au 31/10/2026 ; les partants futurs ne sont pas fournis."
        });
      } catch (error) {
        return json({detail:"Impossible de joindre la source historique Open PMU.",reason:String(error)},502);
      }
    }
    if (url.pathname.startsWith("/api/")) return json({detail:"Route API inconnue"},404);
    return env.ASSETS.fetch(request);
  }
};
