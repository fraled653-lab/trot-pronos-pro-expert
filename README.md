# TROT PRONOS PRO EXPERT

PWA mobile et API d'analyse des courses de trot français (attelé et monté).

> **État : prototype technique.** Le Worker dispose maintenant de deux voies de données gratuites : Open PMU pour les archives historiques et l'interface publique PMU pour le programme, les partants et les rapports par course. L'interface PMU n'est pas officiellement documentée et son fonctionnement doit être vérifié après déploiement. Aucun pronostic, classement ou probabilité n'est garanti.

## Architecture
- `frontend/` : interface web installable (PWA), exploration d'archives et du programme PMU.
- `worker/index.js` : API Cloudflare Worker ; adaptateurs Open PMU et PMU public.
- `backend/` : API FastAPI et score exploratoire (non utilisé par le déploiement Worker actuel).
- `database/schema.sql` : schéma PostgreSQL pour conserver sources, courses, partants, cotes, pronostics et évaluations.
- `docs/DATA_SOURCES.md` : provenance, licences, limites et endpoints.
- `tests/` : tests unitaires du moteur.

## API Worker
- `GET /health`
- `GET /api/results?date=YYYY-MM-DD&hippo=...` — archives Open PMU.
- `GET /api/pmu/programme?date=YYYY-MM-DD` — programme public PMU.
- `GET /api/pmu/course?date=YYYY-MM-DD&reunion=1&course=1` — partants et rapports définitifs d'une course.
- Les rapports définitifs peuvent ne pas être publiés avant la fin de la course.

## Sources gratuites
1. **PMU public** : programme, participants et rapports par course via une interface non officiellement documentée. Disponible sans clé dans les essais connus, mais sans garantie de stabilité, de disponibilité ou de quota. Requêtes à la demande uniquement.
2. **Open PMU API** : archives historiques, avec limitation de débit possible et couverture annoncée jusqu'au 31/10/2026.
3. **Turfin Data** : statistiques agrégées CSV sous CC BY 4.0, attribution obligatoire. Les lignes brutes individuelles ne sont pas redistribuées ; ce n'est pas un remplacement de l'API partants.
4. **LeTROT** : référence officielle métier à consulter ; aucune API publique gratuite documentée n'a été validée pour automatisation.
5. **Equidia** : source éditoriale/vidéo complémentaire, pas une source structurée intégrée.

Aucune source ne doit être interrogée en boucle ni à grande échelle. Respecter les éventuels en-têtes `Retry-After`. Les licences du code et des données sont distinctes : vérifier les conditions avant toute redistribution ou usage commercial.

## Lancer en local
Le déploiement Cloudflare Worker n'utilise pas le backend Python. Pour le backend exploratoire :
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Puis servir `frontend/` avec un serveur HTTP local.

## Principes de validation
1. Conserver source, date et heure de collecte.
2. Séparer strictement les informations pré-départ des informations post-course.
3. Enregistrer chaque prédiction avant le départ.
4. Réaliser les backtests chronologiques sans fuite de données.
5. Mesurer calibration, Brier score, log loss et précision top-k avant d'afficher des probabilités.
6. Ne jamais fabriquer une cote, une ferrure, un chrono ou une statistique manquante.

## Sécurité
Ne jamais committer de clés API, secrets ou chaînes de connexion.

## Licence
Code du prototype : MIT. Cette mention ne concède aucun droit supplémentaire sur les données tierces.
