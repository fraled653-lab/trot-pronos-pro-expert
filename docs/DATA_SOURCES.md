# Source de données — Référentiel IFCE des Trotteurs Français

## Source
- Producteur des fiches : Institut français du cheval et de l'équitation (IFCE), système SIRE.
- Accès technique : API Équidés, service indépendant exposant une extraction datée des fiches publiques IFCE/SIRE.
- API : https://api-equides.org/
- Documentation : https://docs.api-equides.org/reference/
- Provenance et licence : https://docs.api-equides.org/donnees/provenance/
- Jeu IFCE : https://www.data.gouv.fr/datasets/fichier-des-equides

## Licence et attribution
La réutilisation des fiches publiques est annoncée sous Licence Ouverte / Open Licence. L'interface indique l'IFCE, l'intermédiaire API Équidés et la date d'extraction retournée par les métadonnées du service. Vérifier la page de provenance du fournisseur avant toute redistribution ou modification substantielle.

## Données et limites
Les fiches peuvent inclure nom, race, sexe, robe, naissance, généalogie et certains indices selon leur disponibilité. Le service ne constitue pas un historique des courses : pas de partants, arrivées, chronos course par course, drivers ou entraîneurs garantis.

## Architecture minimale
Le Worker sert directement une page HTML intégrée et expose trois routes API. Aucun binding Cloudflare Assets, aucune clé API et aucun backend externe ne sont nécessaires. Les fiches sont recherchées à la demande ; elles ne sont pas importées dans une base locale exhaustive.
