# Référentiel des Trotteurs Français — IFCE

Application web minimale consacrée à la recherche des fiches publiques des chevaux de race Trotteur Français.

## Fonctionnalités
- Recherche par nom.
- Fiche d'identité : nom, race, sexe, naissance et robe selon disponibilité.
- Généalogie : père, mère et père de mère lorsque renseignés.
- Affichage de la provenance et de la date d'extraction disponible.

## Source et limites
Les données proviennent des fiches publiques IFCE/SIRE, consultées via l'API Équidés (service indépendant, sans clé ni abonnement). La licence des données est annoncée comme Licence Ouverte. L'interface affiche l'attribution et la date d'extraction lorsqu'elles sont fournies.

Ce référentiel n'est pas une base de résultats hippiques : il ne fournit pas l'historique des courses, les partants, les chronos, les drivers ou les entraîneurs. Les fiches sont interrogées à la demande ; aucune copie locale exhaustive n'est créée.

- Documentation API : https://docs.api-equides.org/reference/
- Provenance et licence : https://docs.api-equides.org/donnees/provenance/
- Fichier IFCE/SIRE : https://www.data.gouv.fr/datasets/fichier-des-equides

## Déploiement
Le Worker sert directement l'interface HTML intégrée à `worker/index.js`. Aucun binding `ASSETS`, aucune clé API et aucun backend Python ne sont nécessaires pour cette version minimale.

Routes :
- `GET /` — interface de recherche.
- `GET /health` — état du Worker.
- `GET /api/ifce/meta` — provenance et date d'extraction.
- `GET /api/ifce/trotteurs?nom=...&limite=20` — recherche.
- `GET /api/ifce/trotteur?id=...` — fiche détaillée.

Le code du projet et les données IFCE sont soumis à des licences distinctes.
