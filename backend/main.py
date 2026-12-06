from __future__ import annotations

from datetime import date, datetime, timezone
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from scoring import score_runner

app = FastAPI(title="TROT PRONOS PRO EXPERT API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restreindre aux domaines de production au déploiement.
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)

OPEN_PMU_URL = "https://open-pmu-api.vercel.app/api/arrivees"


def _first(data: dict[str, Any], *keys: str) -> Any:
    for key in keys:
        value = data.get(key)
        if value is not None:
            return value
    return None


def normalize_race(raw: dict[str, Any]) -> dict[str, Any]:
    runners_raw = _first(raw, "participants", "partants", "chevaux", "chevaux_details")
    runners = []
    if isinstance(runners_raw, list):
        for item in runners_raw:
            if not isinstance(item, dict):
                continue
            runners.append({
                "numero": _first(item, "numero", "num", "number"),
                "nom": _first(item, "nom", "cheval", "name"),
                "driver": _first(item, "driver", "driver_nom", "jockey"),
                "entraineur": _first(item, "entraineur", "trainer"),
                "arrivee": _first(item, "place", "position", "arrivee"),
                "disqualifie": bool(_first(item, "disqualifie", "disqualified") or False),
                "raw": item,
            })
    return {
        "reunion": _first(raw, "reunion", "reunion_numero", "R"),
        "course": _first(raw, "course", "course_numero", "C"),
        "reunion_course": _first(raw, "nom", "libelle", "prix", "nom_prix"),
        "hippodrome": _first(raw, "hippodrome", "lieu", "racecourse"),
        "heure_depart": _first(raw, "heure", "heure_depart", "start_time"),
        "distance_m": _first(raw, "distance", "distance_m"),
        "discipline": _first(raw, "discipline", "specialite"),
        "nombre_partants": len(runners) if runners else _first(raw, "nombre_partants", "partants"),
        "arrivee": _first(raw, "arrivee", "ordre_arrivee", "ordre"),
        "chevaux_details": runners,
        "raw": raw,
    }


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "trot-pronos-pro-expert"}


@app.get("/api/results")
async def get_results(
    race_date: date = Query(alias="date"),
    hippo: str | None = None,
    discipline: str = "trot",
) -> dict[str, Any]:
    # L'endpoint public consulté est historique ; ne pas le présenter comme les partants du jour.
    pmu_date = race_date.strftime("%m/%d/%Y")
    params: dict[str, str] = {"date": pmu_date}
    if hippo:
        params["hippodrome"] = hippo
    try:
        async with httpx.AsyncClient(timeout=20.0, follow_redirects=True) as client:
            response = await client.get(OPEN_PMU_URL, params=params)
            response.raise_for_status()
            payload = response.json()
    except (httpx.HTTPError, ValueError) as exc:
        raise HTTPException(status_code=502, detail=f"Source historique indisponible : {exc}") from exc

    if isinstance(payload, list):
        raw_races = payload
    elif isinstance(payload, dict):
        raw_races = _first(payload, "courses", "arrivees", "results", "data") or []
    else:
        raw_races = []

    races = [normalize_race(r) for r in raw_races if isinstance(r, dict)]
    if discipline == "trot":
        races = [r for r in races if "trot" in str(r.get("discipline") or "").lower()
                 or r.get("discipline") is None]
    return {
        "date": race_date.isoformat(),
        "source": "Open PMU API (résultats historiques, disponibilité non garantie)",
        "collected_at": datetime.now(timezone.utc).isoformat(),
        "is_future_entries_feed": False,
        "count": len(races),
        "courses": races,
        "warning": "Les résultats historiques ne fournissent pas nécessairement les partants futurs.",
    }


@app.post("/api/score-preview")
async def score_preview(runner: dict[str, Any]) -> dict[str, Any]:
    return score_runner(runner)
