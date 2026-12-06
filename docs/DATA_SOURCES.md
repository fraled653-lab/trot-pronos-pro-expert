# Politique de données — TROT PRONOS PRO EXPERT

Mise à jour : 6 décembre 2026.

## Objectif
La version gratuite commence avec les sources accessibles sans abonnement ni clé payante. Une source n'est intégrée qu'après vérification de son format, de sa disponibilité et de ses conditions d'utilisation. La licence du code d'un projet tiers ne donne pas automatiquement des droits sur les données qu'il expose.

## Sources gratuites avec licence de réutilisation identifiée

### Huggy Database — échantillon de courses françaises sous CC BY 4.0
- Dataset : https://huggingface.co/datasets/huggy-engine/horse-racing-database-fr
- Licence indiquée pour le dépôt public : CC BY 4.0 ; attribution à Huggy Database / huggydatabase.com obligatoire.
- Contenu gratuit vérifié : échantillon du premier trimestre 1999, 931 courses dans `courses.csv` et 932 lignes environ dans `rapports.csv`.
- Champs de courses : date, hippodrome, numéro et nom de course, discipline (dont attelé et monté), distance, nombre de partants, type de piste, état du terrain, pénétromètre, réduction kilométrique et temps total du gagnant, allocation.
- Limites importantes : échantillon de trois mois seulement ; il ne contient ni table des partants, ni fiches chevaux, drivers ou entraîneurs. Les clés de liaison entre courses et rapports sont obfusquées dans l'échantillon ; le producteur indique que les clés peuvent être demandées gratuitement.
- La licence CC BY 4.0 s'applique uniquement à cet échantillon publié. L'archive complète 1996–2026 est payante et n'est pas couverte par cette licence.
- Usage retenu : petit jeu de test légal pour valider l'import CSV, les conversions de dates/devise, la discipline trot et les contrôles de qualité. Ne pas extrapoler ses trois mois à une couverture historique complète.
- Attribution à conserver : « Huggy Database — échantillon de courses françaises, CC BY 4.0 », lien vers le dataset.
- Détails de licence et périmètre : https://huggingface.co/datasets/huggy-engine/horse-racing-database-fr

### Turfin Data — statistiques agrégées sous CC BY 4.0
- Page : https://turfin.fr/turfin-data
- Publie des tableaux CSV agrégés recalculés quotidiennement, avec des statistiques par discipline, âge, cotes, hippodrome, disqualifications et configuration de ferrure.
- Licence annoncée : Creative Commons Attribution 4.0 (CC BY 4.0). Attribution demandée : « d'après les données PMU, analyse Turfin » avec le lien vers la page.
- Les statistiques agrégées ne sont pas un historique individuel de chaque cheval et ne remplacent pas les partants ou résultats détaillés.
- Usage retenu : références statistiques descriptives et contrôle de cohérence agrégé ; ne pas reconstruire des lignes individuelles à partir de ces agrégats.
- Page de provenance et limites : https://turfin.fr/donnees

### IFCE / SIRE — identité publique des équidés sous Licence Ouverte
- Jeu de données : https://www.data.gouv.fr/datasets/fichier-des-equides
- Producteur : Institut français du cheval et de l'équitation (IFCE), système SIRE.
- Licence indiquée : Licence Ouverte / Open Licence.
- Contenu : nom, race, sexe, robe, date et pays de naissance, date de mort pour les équidés immatriculés en France depuis 1976.
- Limite : ce fichier n'est pas une base de courses ; il ne fournit pas les performances, partants, chronos, entraîneurs ou drivers.
- Usage retenu : référentiel complémentaire pour vérifier l'identité, le sexe, la race et l'année de naissance d'un cheval, avec rapprochement prudent sur le nom et gestion des homonymes.
- Source et licence : https://www.data.gouv.fr/datasets/fichier-des-equides

### API Équidés — référentiel public IFCE, Licence Ouverte
- Documentation : https://docs.api-equides.org/reference/
- API : https://api-equides.org/
- Service indépendant qui expose une extraction datée de fiches publiques IFCE/SIRE (plus de 4,4 millions de fiches selon sa documentation), sans clé ni compte.
- Données disponibles : identité des équidés, race, sexe, robe, naissance, généalogie et indices de performance selon les fiches publiques.
- Licence des données annoncée : Licence Ouverte / réutilisation d'informations publiques (CRPA L321-1). Le service demande de mentionner l'IFCE, la source et la date d'extraction indiquée par `/v1/meta`, et de ne pas dénaturer les données.
- Le code du service est MIT, mais cela ne remplace pas la licence des données.
- Limite : ce n'est pas un historique des courses hippiques ; pas de résultats course par course, partants, chronos de chaque course, drivers ou entraîneurs garantis. Les indices ne doivent pas être assimilés à des performances de course détaillées.
- Usage retenu : référentiel d'identité/pedigree et variables publiques de profil cheval ; rapprochement prudent, gestion des homonymes, conservation de la date d'extraction et attribution.
- La fiche IFCE officielle reste la référence ; l'API est une extraction indépendante et datée.
- Sources : https://www.data.gouv.fr/dataservices/api-equides et https://docs.api-equides.org/donnees/provenance/

## Open PMU API — archives de résultats, droits sur les données à clarifier
- Endpoint : https://open-pmu-api.vercel.app/api/arrivees
- Requêtes simples documentées sans clé.
- Paramètres : date (MM/DD/YYYY), hippodrome ou nom du prix.
- Couverture annoncée dans la documentation consultée : 22/01/2004 au 31/10/2026 ; dernière mise à jour annoncée : 04/11/2026.
- Les réponses peuvent contenir discipline, hippodrome, distance, nombre de partants, arrivée et certains détails de chevaux.
- Les détails individuels montrés dans l'exemple de la documentation peuvent être limités aux chevaux classés dans les premiers rangs ; ils ne constituent pas nécessairement une liste exhaustive des partants.
- Aucune garantie de disponibilité, aucun engagement de débit et aucune pagination ne sont publiés.
- Le dépôt du code de l'API est sous MIT, mais sa documentation précise que cette licence ne concède aucun droit particulier sur les données de courses.
- Statut : source technique publique utile pour exploration et tests ciblés, mais **ne pas considérer les données comme librement réutilisables ou redistribuables** sans confirmation des droits applicables auprès du détenteur des données.
Documentation : https://github.com/open-pmu-api/open-pmu-api

## PMU — programme, partants et résultats (adaptateur gratuit ajouté, droits à confirmer)
- Base interrogée : https://online.turfinfo.api.pmu.fr/rest/client/1
- Routes intégrées au Worker :
  - `GET /api/pmu/programme?date=YYYY-MM-DD`
  - `GET /api/pmu/course?date=YYYY-MM-DD&reunion=1&course=1`
- Le premier endpoint tente de récupérer le programme ; le second interroge les participants et les rapports définitifs d'une course.
- Cette interface n'est pas une API officiellement documentée avec contrat public. Le format, les en-têtes requis, la disponibilité et les conditions d'accès peuvent changer.
- Les appels sont déclenchés à la demande ; pas de collecte massive ni de polling fréquent. Respecter les éventuels en-têtes Retry-After.
- Statut : accès technique observé, mais droits de collecte, conservation et réutilisation/redistribution des données non établis par une licence ouverte. Ne pas présenter ces données comme open data ni les redistribuer sans autorisation ou conditions explicites.

## Harness Racing API — résultats quotidiens français, offre gratuite limitée
- Site : https://harnessracingapi.com/
- Documentation : https://harnessracingapi.com/documentation
- Couverture France annoncée par le fournisseur : historique en cours de constitution depuis 1985 ; la documentation publique mentionne une couverture variable selon les pays et les champs. Les chiffres de couverture doivent être revérifiés dans l'API avant toute analyse.
- Offre gratuite : résultats de la veille uniquement, tous pays, 100 appels/jour et 10 appels/minute. L'offre gratuite ne donne pas accès à l'archive complète, aux partants futurs ni aux statistiques avancées.
- Archive complète : offre payante ; non utilisée dans ce projet.
- Conditions : https://harnessracingapi.com/terms
- Les conditions permettent d'utiliser les données dans sa propre application, mais interdisent la revente, la republication en masse, la redistribution sous forme de flux/API et le téléchargement massif visant à reconstruire leur base. Respecter les quotas et garder la clé privée.
- Intégration Worker : `GET /api/harness/france/yesterday`, proxy des résultats de la veille pour `country=FR`. La clé doit être configurée côté Cloudflare sous le secret `HARNESS_RACING_API_KEY`; elle ne doit jamais être commise dans GitHub ou envoyée dans le frontend.
- Le Worker ne télécharge pas l'archive, ne constitue pas de copie locale complète et ne fournit pas de flux de redistribution. Une mise en cache HTTP de 15 minutes réduit les appels répétés.
- Statut : connecteur ajouté au code, mais non opérationnel tant que le secret API n'est pas configuré et que le Worker n'a pas été redéployé et testé.
- Source des limites et conditions : documentation et conditions officielles du fournisseur (liens ci-dessus).

## Geny — import automatisé non autorisé par les CGU actuelles
- Site : https://www.geny.com/
- Conditions générales : https://www.geny.com/informations-legales/cgu
- L'article III.4 des CGU consultées interdit notamment le téléchargement des informations, la copie du site et l'extraction ou la réutilisation de parties de ses bases de données et archives sans autorisation écrite préalable de MATCHEM.
- En conséquence, pas de scraping, collecte automatisée ou import de ses archives sans autorisation écrite.
- Statut : désactivé / non connecté.

## Autres médias hippiques — pas de collecte automatique
### Le Veinard
- Site : https://www.leveinard.com/
- Source éditoriale potentielle ; accès gratuit variable. Aucune extraction automatisée ni réutilisation des contenus sans autorisation vérifiée.

### Turf Journal
- Site : https://turfjournal.com/
- Source candidate à vérifier. Pas de collecte automatisée tant que les conditions de réutilisation et un flux autorisé ne sont pas établis.

### Paris-Turf
- Site : https://www.paris-turf.com/
- Presse hippique ; accès gratuit variable. Pas d'extraction automatisée ni de réutilisation des contenus sans autorisation vérifiée.

## LeTROT — référence officielle à intégrer sous contrôle
Site : https://www.letrot.com/  
Infonet : https://infonet.letrot.com/

LeTROT est la référence métier prioritaire pour le calendrier, les engagements, partants, fiches chevaux et résultats du trot français. À ce stade, aucune API publique officielle documentée n'a été validée pour une intégration automatisée gratuite. Ne pas scraper à grande échelle, contourner de protection, ni supposer qu'une page web autorise la réutilisation automatisée. L'intégration attendra une interface publique autorisée, un export réutilisable ou un accord.

## Equidia — source éditoriale complémentaire
Equidia peut apporter vidéos, replays, commentaires et contexte éditorial. Aucun contenu ne sera réutilisé sans vérifier les droits applicables.

## Sources payantes exclues
Les API commerciales proposant historiques enrichis, chronos, ferrures, cotes historisées et exports sont exclues tant qu'aucun budget n'est autorisé.

## Plan d'enrichissement historique autorisé
1. Intégrer d'abord l'échantillon Huggy CC BY 4.0 comme jeu de validation technique, avec attribution et conservation de sa licence.
2. Étudier l'import des CSV Turfin Data pour les seules statistiques agrégées, en respectant l'attribution CC BY 4.0.
3. Étudier l'import du fichier IFCE/SIRE comme référentiel d'identité des équidés, en respectant la Licence Ouverte et les règles de rapprochement.
4. Continuer à tester Open PMU et l'interface PMU uniquement dans le cadre permis par leurs conditions ; ne pas assimiler accès public à licence de réutilisation.
5. Ne pas compléter les champs absents par extraction de Geny. Conserver les valeurs inconnues comme nulles.
6. Avant toute intégration d'une nouvelle source, documenter sa licence, son mode d'accès, les champs, les limites, la date de validité et les règles de conservation.
7. Les archives historiques ne doivent jamais être mélangées aux données disponibles avant le départ sans horodatage de disponibilité.

## Traçabilité obligatoire
Pour chaque donnée importée, conserver autant que possible : source et URL/identifiant ; date de course ; heure UTC de collecte ; moment où l'information était disponible ; champs fournis et absents ; licence/conditions et attribution ; copie brute ou empreinte pour audit. Une valeur absente reste inconnue : ne jamais la remplacer par zéro ou une valeur inventée.

## Règles d'analyse et de backtest
1. Séparer données pré-départ et post-course.
2. Enregistrer chaque prédiction avant le départ et conserver son état initial.
3. Ne jamais injecter arrivée, rapports ou cotes postérieures au départ dans les variables prédictives.
4. Évaluer chronologiquement, sans fuite de données.
5. Mesurer calibration, Brier score, log loss et performances top-k avant d'afficher des probabilités.
6. Afficher couverture et confiance des données ; s'abstenir si elles sont insuffisantes.
