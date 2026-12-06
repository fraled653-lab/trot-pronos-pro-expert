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

## Presse hippique gratuite — sources de recoupement éditorial
Ces sites peuvent aider l'utilisateur à confronter l'analyse automatique aux avis de la presse. Ils ne sont pas considérés comme des fournisseurs de données structurées du moteur tant qu'un flux réutilisable, une autorisation et un schéma stable n'ont pas été vérifiés.

### Le Veinard
- Site : https://www.leveinard.com/
- Des informations gratuites sont annoncées pour les partants officiels, résultats, rapports et commentaires de course ; la Centrale du Veinard et certains pronostics détaillés sont réservés aux abonnés.
- Usage envisagé : consultation humaine et comparaison éditoriale uniquement. Ne pas automatiser l'extraction des pronostics ou redistribuer les commentaires sans vérifier les conditions et droits applicables.
- Référence descriptive : https://www.turfoo.fr/presse-hippique/le-veinard/

### Geny
- Site : https://www.geny.com/
- Programme, partants, fiches chevaux, drivers, entraîneurs, résultats et contenus de pronostics sont consultables selon les rubriques et leurs conditions d'accès.
- Usage envisagé : source de vérification manuelle et de comparaison. Ne pas supposer que le contenu éditorial ou les fiches peuvent être aspirés ou redistribués automatiquement.
- Référence : https://www.geny.com/

### Turf Journal
- Site : https://turfjournal.com/
- Le site se présente comme un média hippique gratuit avec programme, pronostics, partants et résultats.
- Statut : source candidate à tester course par course ; exactitude, provenance des données, stabilité technique et droits de réutilisation restent à vérifier.
- Usage envisagé : comparaison humaine uniquement avant validation complémentaire.
- Référence : https://turfjournal.com/

### Paris-Turf
- Site : https://www.paris-turf.com/
- Presse hippique généraliste et source possible de commentaires et pronostics ; l'accès gratuit varie selon les contenus.
- Usage envisagé : recoupement éditorial manuel, sans extraction automatisée ni réutilisation des contenus sans autorisation.
- Référence : https://www.paris-turf.com/

### Règle de traitement des pronostics de presse
- Les pronostics de presse sont des avis externes, pas des faits ni des résultats.
- Si une saisie manuelle est ajoutée ultérieurement, conserver le nom de la publication, la date/heure de capture, la course, les numéros cités et la référence consultable.
- Comparer ces avis aux résultats après course sur un historique horodaté ; mesurer leur performance sur un échantillon suffisant avant de leur attribuer un poids.
- Ne pas utiliser un pronostic publié après le départ comme variable pré-course.
- Ne pas inventer les pronostics manquants et ne pas traiter l'absence d'un cheval dans un journal comme un signal négatif.
- Ne pas scraper les sites, contourner les paywalls ou protections, ni republier leurs textes. Prioriser les liens vers les pages sources et la saisie manuelle autorisée.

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
