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
- Les détails individuels montrés dans l'exemple de la documentation peuvent être limités aux chevaux classés dans les premiers rangs ; ils ne constituent pas nécessairement une liste exhaustive des partants.
- Aucune garantie de disponibilité, aucun engagement de débit et aucune pagination ne sont publiés.
- Usage actuel : archive exploratoire, pas flux du programme du jour.
- Le dépôt du code de l'API est sous MIT, mais cela ne concède pas de droits supplémentaires sur les données de courses. Vérifier les conditions applicables avant redistribution ou usage commercial.
Documentation : https://github.com/open-pmu-api/open-pmu-api

## PMU — programme, partants et résultats (adaptateur gratuit ajouté)
- Base interrogée : https://online.turfinfo.api.pmu.fr/rest/client/1
- Routes intégrées au Worker :
  - `GET /api/pmu/programme?date=YYYY-MM-DD`
  - `GET /api/pmu/course?date=YYYY-MM-DD&reunion=1&course=1`
- Le premier endpoint tente de récupérer le programme ; le second interroge les participants et les rapports définitifs d'une course.
- Cette interface alimente le site et l'application PMU mais n'est pas une API officiellement documentée avec contrat public. Le format, les en-têtes requis, la disponibilité et les conditions d'accès peuvent changer. Le Worker renvoie le statut HTTP amont et conserve les données brutes pour diagnostic.
- Les rapports définitifs peuvent être absents avant la fin de la course ou avant leur publication officielle. Une réponse vide ou une erreur n'est pas interprétée comme une absence de course.
- Les appels sont déclenchés à la demande par l'utilisateur ; ne pas mettre en place de collecte massive ou de polling fréquent. Respecter les éventuels en-têtes Retry-After.
- Le code ne contourne pas de contrôle d'accès et n'utilise aucune clé payante. Avant toute redistribution ou usage commercial, vérifier les conditions applicables aux données PMU.
- Référence technique indicative utilisée pour les chemins : https://online.turfinfo.api.pmu.fr/rest/client/1/programme/{DDMMYYYY} puis `/R{n}/C{n}/participants` et `/rapports-definitifs`. Ce sont des chemins observés dans des projets tiers, pas une spécification contractuelle du PMU.

## Turfin Data — statistiques agrégées sous CC BY 4.0
- Page : https://turfin.fr/turfin-data
- Publie des tableaux CSV agrégés recalculés quotidiennement, avec des statistiques par discipline, âge, cotes, hippodrome, disqualifications et configuration de ferrure.
- Licence annoncée : Creative Commons Attribution 4.0 (CC BY 4.0). Attribution demandée : « d'après les données PMU, analyse Turfin » avec le lien vers la page.
- Les lignes brutes individuelles, historiques individuels complets et relevés de cotes ne sont pas redistribués dans ces exports. Ces CSV agrégés ne peuvent donc pas remplacer les partants ou résultats individuels.
- Les exports ne sont pas encore importés automatiquement dans le Worker : les liens CSV doivent être identifiés et leur schéma validé avant intégration. Les statistiques agrégées peuvent servir de référence descriptive, jamais de données pré-course d'un cheval individuel.
- Page de provenance et limites : https://turfin.fr/donnees

## Geny — historique consultable, import automatisé non autorisé par les CGU actuelles
- Site : https://www.geny.com/
- Le guide Geny décrit des informations utiles à l'analyse historique : records absolus et par spécialité, records sur parcours/distance, musique et statistiques des professionnels. La fiche de course passée peut également présenter la cote et le déroulement.
- Documentation d'aide : https://www.geny.com/web/aide/index.html
- Conditions générales : https://www.geny.com/informations-legales/cgu
- Point juridique bloquant : l'article III.4 des CGU consultées interdit notamment le téléchargement des informations, la copie du site et l'extraction ou la réutilisation de parties substantielles ou non des bases de données et archives, y compris à des fins privées, sans autorisation écrite préalable de MATCHEM.
- En conséquence, TROT PRONOS PRO EXPERT ne doit pas scraper Geny, automatiser la collecte, télécharger ses archives, ni importer ses fiches de courses/chevaux sans autorisation écrite préalable. Le fait qu'une page ou un compte soit gratuit ne vaut pas autorisation de réutilisation.
- Statut d'intégration : **désactivé / non connecté**. Une intégration ne pourra être développée qu'après obtention d'une autorisation écrite précisant les données, le volume, la conservation et la redistribution permise.
- Geny reste une référence documentaire consultable manuellement par l'utilisateur dans le cadre des conditions du site ; aucune donnée Geny n'est copiée dans notre base.

## Autres médias hippiques — pas de collecte automatique
### Le Veinard
- Site : https://www.leveinard.com/
- Source éditoriale potentielle ; accès gratuit variable.
- Aucune extraction automatisée ni réutilisation des contenus sans autorisation vérifiée.

### Turf Journal
- Site : https://turfjournal.com/
- Source candidate à vérifier pour les données publiquement présentées.
- Pas de collecte automatisée tant que les conditions de réutilisation et un flux autorisé ne sont pas établis.

### Paris-Turf
- Site : https://www.paris-turf.com/
- Presse hippique ; accès gratuit variable selon les contenus.
- Pas d'extraction automatisée ni de réutilisation des contenus sans autorisation vérifiée.

## LeTROT — référence officielle à intégrer sous contrôle
Site : https://www.letrot.com/  
Infonet : https://infonet.letrot.com/

LeTROT est la référence métier prioritaire pour le calendrier, les engagements, partants, fiches chevaux et résultats du trot français. À ce stade, aucune API publique officielle documentée n'a été validée pour une intégration automatisée gratuite. Ne pas scraper à grande échelle, contourner de protection, ni supposer qu'une page web autorise la réutilisation automatisée. L'intégration attendra une interface publique autorisée, un export réutilisable ou un accord.

## Equidia — source éditoriale complémentaire
Equidia peut apporter vidéos, replays, commentaires et contexte éditorial. Ce n'est pas la source structurée prioritaire pour alimenter automatiquement les partants et variables statistiques. Aucun contenu ne sera réutilisé sans vérifier les droits applicables.

## Sources payantes exclues
Les API commerciales proposant historiques enrichis, chronos, ferrures, cotes historisées et exports sont exclues tant qu'aucun budget n'est autorisé.

## Plan d'enrichissement historique autorisé
1. Exploiter les réponses historiques Open PMU déjà disponibles, en respectant les limites de débit et en conservant la réponse brute, la source, la date de collecte et la couverture réelle.
2. Compléter uniquement avec des sources proposant explicitement un accès automatisable et des droits de réutilisation compatibles, ou avec des jeux de données dont la licence autorise clairement l'usage prévu.
3. Ne pas compléter les champs absents par extraction de Geny. Conserver les valeurs inconnues comme nulles.
4. Avant toute intégration d'une nouvelle source, documenter sa licence, son mode d'accès, les champs, les limites, la date de validité et les règles de conservation.
5. Les archives historiques ne doivent jamais être mélangées aux données disponibles avant le départ sans horodatage de disponibilité.

## Traçabilité obligatoire
Pour chaque donnée importée, conserver autant que possible : source et URL/identifiant ; date de course ; heure UTC de collecte ; moment où l'information était disponible ; champs fournis et absents ; licence/conditions et attribution ; copie brute ou empreinte pour audit. Une valeur absente reste inconnue : ne jamais la remplacer par zéro ou une valeur inventée.

## Règles d'analyse et de backtest
1. Séparer données pré-départ et post-course.
2. Enregistrer chaque prédiction avant le départ et conserver son état initial.
3. Ne jamais injecter arrivée, rapports ou cotes postérieures au départ dans les variables prédictives.
4. Évaluer chronologiquement, sans fuite de données.
5. Mesurer calibration, Brier score, log loss et performances top-k avant d'afficher des probabilités.
6. Afficher couverture et confiance des données ; s'abstenir si elles sont insuffisantes.
