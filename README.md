# TROT PRONOS PRO EXPERT

PWA mobile et API d'analyse des courses de trot français (attelé et monté).

> **État : prototype technique.** Le Worker propose l'interface publique PMU pour le programme, les partants et les rapports par course, ainsi que Harness Racing pour les résultats français de la veille. L'interface PMU n'est pas officiellement documentée et son fonctionnement doit être vérifié après déploiement. Aucun pronostic, classement ou probabilité n'est garanti.

## Architecture
- `frontend/` : interface web installable (PWA), programme PMU et résultats Harness Racing.
- `worker/index.js` : API Cloudflare Worker ; adaptateurs Harness Racing et PMU public.
- `backend/` : API FastAPI et score exploratoire (non utilisé par le déploiement Worker actuel).
- `database/schema.sql` : schéma PostgreSQL pour conserver sources, courses, partants, cotes, pronostics et évaluations.
- `docs/DATA_SOURCES.md` : provenance, licences, limites et endpoints.
- `tests/` : tests unitaires du moteur.

## API Worker
- `GET /health`
- `GET /api/ifce/meta` — provenance et date d'extraction du référentiel public IFCE.
- `GET /api/ifce/trotteurs?nom=...&limite=20` — recherche de Trotteurs Français.
- `GET /api/ifce/trotteur?id=...` — fiche individuelle et généalogie disponible.

- `GET /api/pmu/programme?date=YYYY-MM-DD` — programme public PMU.
- `GET /api/pmu/course?date=YYYY-MM-DD&reunion=1&course=1` — partants et rapports définitifs d'une course.
- Les rapports définitifs peuvent ne pas être publiés avant la fin de la course.

## Référentiel des trotteurs français
L'application interroge à la demande l'API Équidés (service indépendant) qui expose une extraction datée des fiches publiques IFCE/SIRE. La recherche est filtrée sur la race « Trotteur Français ». Les fiches peuvent fournir nom, race, sexe, année/date de naissance, robe et généalogie selon disponibilité. Le service ne fournit pas un historique des courses, des chronos, des partants, des drivers ou des entraîneurs. Les réponses sont consultées à la demande et ne sont pas importées dans une base locale persistante. L'interface affiche la source et la date d'extraction pour respecter la Licence Ouverte. L'API est sans clé ni compte.

## Sources gratuites
1. **PMU public** : programme, participants et rapports par course via une interface non officiellement documentée. Disponible sans clé dans les essais connus, mais sans garantie de stabilité, de disponibilité ou de quota. Requêtes à la demande uniquement.
2. **Turfin Data** : statistiques agrégées CSV sous CC BY 4.0, attribution obligatoire. Les lignes brutes individuelles ne sont pas redistribuées ; ce n'est pas un remplacement de l'API partants.
3. **LeTROT** : référence officielle métier à consulter ; aucune API publique gratuite documentée n'a été validée pour automatisation.
4. **Equidia** : source éditoriale/vidéo complémentaire, pas une source structurée intégrée.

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
