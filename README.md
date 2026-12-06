# TROT PRONOS PRO EXPERT

PWA mobile et API d'analyse des courses de trot français (attelé et monté).

> **État : prototype technique.** Les données historiques disponibles ne constituent pas un flux fiable des partants du jour. Aucun pronostic, classement ou probabilité n'est garanti. Le moteur s'abstient lorsqu'il manque des données vérifiées.

## Architecture
- `frontend/` : interface web installable (PWA).
- `backend/` : API FastAPI, adaptateur Open PMU et score exploratoire.
- `database/schema.sql` : schéma PostgreSQL pour conserver sources, courses, partants, cotes, pronostics et évaluations.
- `tests/` : tests unitaires du moteur.

## Lancer en local
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Puis servir le dossier `frontend` avec un serveur HTTP, par exemple :
```bash
cd frontend
python -m http.server 8080
```
Ouvrir http://localhost:8080. Par défaut, l'interface appelle http://localhost:8000.

## API
- `GET /health`
- `GET /api/results?date=YYYY-MM-DD&hippo=...`
- `GET /api/results?date=YYYY-MM-DD&discipline=trot`

## Données et limites
L'adaptateur Open PMU vise un endpoint public de résultats historiques. Il ne faut pas l'interpréter comme un flux officiel temps réel des engagements ou des partants futurs. Les formats de réponse peuvent changer ; la normalisation reste prudente et conserve le payload brut.

Avant tout usage régulier, vérifier la disponibilité, les conditions d'utilisation, la licence des données sources, les droits de redistribution et la stabilité de l'API. Les licences du code et des données sont distinctes.

## Principes de validation
1. Conserver la date et l'heure de collecte ainsi que la source.
2. Séparer strictement les informations disponibles avant le départ des résultats post-course.
3. Enregistrer les pronostics horodatés avant le départ.
4. Réaliser les backtests chronologiques sans fuite de données.
5. Mesurer calibration, Brier score, log loss et précision top-k avant d'afficher des probabilités.
6. Ne jamais fabriquer une cote, une ferrure, un chrono ou une statistique manquante.

## Sécurité
Ne jamais committer de clés API, secrets ou chaînes de connexion. Configurer les secrets uniquement dans l'environnement de déploiement.

## Licence
Code du prototype : MIT. Cette mention ne concède aucun droit supplémentaire sur les données tierces.
