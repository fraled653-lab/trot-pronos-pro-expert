"""Score heuristique exploratoire : ce n'est pas une probabilité."""
from __future__ import annotations

from typing import Any


def score_runner(runner: dict[str, Any]) -> dict[str, Any]:
    """Retourne un score uniquement si des signaux numériques vérifiables existent.

    Les résultats historiques bruts ne suffisent pas à calculer une probabilité.
    """
    fields = {
        "recent_form_score": 0.35,
        "driver_score": 0.20,
        "trainer_score": 0.15,
        "distance_score": 0.15,
        "track_score": 0.15,
    }
    available = [(key, weight, runner.get(key)) for key, weight in fields.items()
                 if isinstance(runner.get(key), (int, float))]
    if len(available) < 3:
        return {
            "status": "insufficient_data",
            "score": None,
            "signals_used": [key for key, _, _ in available],
            "message": "Données vérifiées insuffisantes : aucun score calculé.",
        }

    weight_sum = sum(weight for _, weight, _ in available)
    score = sum(float(value) * weight for _, weight, value in available) / weight_sum
    return {
        "status": "exploratory",
        "score": round(score, 2),
        "signals_used": [key for key, _, _ in available],
        "message": "Score heuristique exploratoire, non calibré et non assimilable à une probabilité.",
    }
