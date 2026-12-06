# Politique de données — TROT PRONOS PRO EXPERT

Mise à jour : 6 décembre 2026.

## Objectif
La version gratuite commence avec les sources accessibles sans abonnement ni clé payante. Une source n'est intégrée qu'après vérification de son format, de sa disponibilité et de ses conditions d'utilisation. La licence du code d'un projet tiers ne donne pas automatiquement des droits sur les données qu'il expose.

## Open PMU API — archives de résultats
- Endpoint : https://open-pmu-api.vercel.app/api/arrivees
- Requêtes simples documentées sans clé.
- Paramètres : date (MM/DD/YYYY), hippodrome ou nom du prix.
- Couverture annoncée dans la documentation consultée : 22/01/2004 au 31/10/2026 ; dernière mise à jour annoncée : 04/11/2026.
- Les réponses peuvent contenir discipline, hippodrome, distance, nombre de partants, arrivée et certains détails de chevaux.
- Les détails individuels montrés dans l'exemple de la documentation sont limités aux chevaux classés dans les premiers rangs ; ils ne constituent pas une liste exhaustive des partants.
- Aucune garantie de disponibilité, aucun engagement de débit et aucune pagination ne sont publiés.
- Usage actuel : archive exploratoire, pas flux du programme du jour.
- Le dépôt du code de l'API est sous MIT, mais cela ne concède pas de droits supplémentaires sur les données de courses. Vérifier les conditions applicables avant redistribution ou usage commercial.
Documentation : https://github.com/open-pmu-api/open-pmu-api

## LeTROT — référence officielle à intégrer sous contrôle
Site : https://www.letrot.com/  
Infonet : https://infonet.letrot.com/

LeTROT est la référence métier prioritaire pour le calendrier, les engagements, partants, fiches chevaux et résultats du trot français. À ce stade, aucune API publique officielle documentée n'a été validée pour une intégration automatisée gratuite. Ne pas scraper à grande échelle, contourner de protection, ni supposer qu'une page web autorise la réutilisation automatisée. L'intégration attendra une interface publique autorisée, un export réutilisable ou un accord.

## PMU — programme et données publiques
Le PMU est une source complémentaire à étudier pour programmes, partants, cotes et résultats. Certaines interfaces publiques ne sont pas officiellement documentées et peuvent changer sans préavis. Elles ne seront pas considérées comme une API stable avant validation technique et juridique. Les cotes doivent être horodatées et identifiées par opérateur.

## Equidia — source éditoriale complémentaire
Equidia peut apporter vidéos, replays, commentaires et contexte éditorial. Ce n'est pas la source structurée prioritaire pour alimenter automatiquement les partants et variables statistiques. Aucun contenu ne sera réutilisé sans vérifier les droits applicables.

## Sources payantes exclues
Les API commerciales proposant historiques enrichis, chronos, ferrures, cotes historisées et exports sont exclues tant qu'aucun budget n'est autorisé.

## Traçabilité obligatoire
Pour chaque donnée importée, conserver autant que possible : source et URL/identifiant ; date de course ; heure UTC de collecte ; moment où l'information était disponible ; champs fournis et absents ; licence/conditions et attribution ; copie brute ou empreinte pour audit. Une valeur absente reste inconnue : ne jamais la remplacer par zéro ou une valeur inventée.

## Règles d'analyse et de backtest
1. Séparer données pré-départ et post-course.
2. Enregistrer chaque prédiction avant le départ et conserver son état initial.
3. Ne jamais injecter arrivée, rapports ou cotes postérieures au départ dans les variables prédictives.
4. Évaluer chronologiquement, sans fuite de données.
5. Mesurer calibration, Brier score, log loss et performances top-k avant d'afficher des probabilités.
6. Afficher couverture et confiance des données ; s'abstenir si elles sont insuffisantes.
