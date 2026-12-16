/* =============================================================================
   Atlas Carbone — données du cours (aucune logique, aucun rendu ici)

   Hiérarchie :  module  ->  leçon  ->  étape
   Une étape = une idée (1 à 2 paragraphes) + un changement de schéma + des chiffres.

   Chargement, script classique (fonctionne en file:// sans serveur) :
       <script src="data/cours.js"></script>

   --- Vocabulaire d'une scène ------------------------------------------------
   Une leçon déclare son `cast` une seule fois : chaque élément a un nom, une
   position sur une grille (x, y en unités, z en hauteur) et un aspect.
   Une étape dit seulement ce qu'elle allume :  scene: { on: [...], flux: [...] }

     kind    block    objet posé au sol (boîte isométrique + icône + étiquette)
             figure   acteur debout (personne, camion, machine mobile)
             plume    panache qui s'échappe d'un objet
             tag      pastille posée à côté d'un objet (le "5" de la légende)
     tone    green | amber | blue | violet | rust | slate   (famille de couleur)
     glyph   nom d'icône : factory, flame, truck, furnace, snow, bolt, pylon,
             contract, steam, supplier, box, client, bin, border, stamp, file,
             gauge, bank, cloud

   --- Vocabulaire d'une étape -----------------------------------------------
     short     nom court affiché dans la barre d'étapes
     chapter   setup | problem | insight | technique | tradeoff | recap
               -> libellé et couleur du badge dans le panneau de droite
     title     titre de l'étape
     body      paragraphes (tableau : un élément = un paragraphe)
     values    valeurs des indicateurs, par clé déclarée dans lesson.metrics
     changes   ce qui apparaît par rapport à l'étape précédente
     callout   encadré latéral facultatif : { kind, text }
     scene     on: éléments du cast affichés ; flux: trajets animés
                 flux: { from, to, via?: [[x,y],...], kind: "co2"|"power"|"goods"|"data", label? }

   --- Provenance du contenu -------------------------------------------------
   Source : Desktop/donnees.txt (scopes 1/2/3, 15 catégories, MACF, formule).
   Les facteurs d'émission sont des valeurs de travail : verified:false tant
   qu'aucune source datée ne les remplace. Ne jamais publier un chiffre non sourcé.
   ============================================================================= */

window.COURS = {

  meta: {
    title: "Atlas Carbone",
    tagline: "Comprendre un bilan carbone, du périmètre au calcul",
    lang: "fr",
    version: "0.1.0"
  },

  modules: [
    {
      id: "perimetre", num: "01", title: "Le périmètre", color: "green",
      summary: "Trois scopes pour ranger toutes les émissions d’une entreprise.",
      lessons: ["scope-1", "scope-2", "scope-3"]
    },
    {
      id: "macf", num: "02", title: "Le MACF", color: "blue",
      summary: "Déclarer le carbone incorporé d’un produit importé dans l’Union européenne.",
      lessons: ["macf-declaration"]
    }
  ],

  lessons: [

    /* ============================================================== SCOPE 1 */
    {
      id: "scope-1",
      module: "perimetre",
      num: "01",
      title: "Ce que l’entreprise fait brûler",
      short: "Scope 1",
      summary: "Les émissions produites par les sources qu’elle possède ou contrôle.",
      minutes: 8,
      level: "débutant",
      metrics: [
        { key: "sources", label: "sources directes" },
        { key: "conso", label: "combustible", unit: "kWh" },
        { key: "total", label: "émissions", unit: "kg CO₂e" }
      ],
      legend: [["factory", "procédé"], ["flame", "combustion"], ["truck", "mobile"], ["snow", "fuite"]],
      cast: {
        usine:     { kind: "prop", model: "usine", x: 0, y: 0, label: "Usine" },
        chaudiere: { kind: "block", x: -6, y: 4, s: 2.4, h: 10, tone: "amber", glyph: "flame", label: "Chaudière" },
        four:      { kind: "block", x: 6, y: 5, s: 2.4, h: 12, tone: "rust", glyph: "furnace", label: "Four" },
        camion:    { kind: "figure", x: -4, y: -7, tone: "blue", glyph: "truck", label: "Camion" },
        fuite:     { kind: "figure", x: 5, y: -6, tone: "violet", glyph: "snow", label: "Fuite de fluide" },
        fumee:     { kind: "plume", x: -6, y: 4, z: 12, tone: "slate", label: "CO₂" },
        compteur:  { kind: "tag", x: 2, y: 10, tone: "ink", label: "1 site" }
      },
      goals: [
        { text: "Reconnaître une source directe", step: 1 },
        { text: "Séparer combustion fixe et mobile", step: 5 },
        { text: "Savoir qu’une fuite de fluide compte", step: 6 }
      ],
      steps: [
        {
          short: "Le périmètre",
          chapter: "setup",
          title: "La frontière, c’est le contrôle",
          body: [
            "Le scope 1 couvre les sources que l’entreprise possède ou contrôle. Ce n’est pas une question de lieu, mais de propriété : une chaudière louée reste en scope 1 si c’est elle qui l’exploite.",
            "Tant qu’on ne sait pas où passe cette frontière, tout le reste du bilan est faux."
          ],
          values: { sources: 1, conso: 0, total: 0 },
          changes: ["+ l’usine"],
          scene: { on: ["usine", "compteur"] }
        },
        {
          short: "Brûler",
          chapter: "technique",
          title: "Faire brûler du combustible",
          body: [
            "Chaudières, fours, groupes électrogènes : tout ce qui brûle sur place libère le carbone du combustible sous forme de CO₂.",
            "On mesure ce qui entre — des kilowattheures, des litres, des tonnes — jamais ce qui sort directement."
          ],
          values: { sources: 2, conso: 1000, total: 0 },
          changes: ["+ la chaudière", "+ le compteur de gaz"],
          scene: { on: ["usine", "compteur", "chaudiere"], flux: [{ from: "chaudiere", to: "usine", kind: "power" }] }
        },
        {
          short: "Le facteur",
          chapter: "technique",
          title: "Le carbone devient du CO₂",
          body: [
            "Le facteur d’émission dit combien de CO₂ sort par unité consommée. Il dépend du combustible, pas de l’entreprise.",
            "C’est une donnée externe : elle doit être sourcée, datée et versionnée. Un facteur périmé fausse tout le bilan, sans qu’aucune erreur visible n’apparaisse."
          ],
          values: { sources: 2, conso: 1000, total: 0 },
          changes: ["+ le panache"],
          callout: { kind: "technique", text: "0,202 kg CO₂e par kWh de gaz : cette valeur est une hypothèse de travail, pas une donnée officielle." },
          scene: { on: ["usine", "compteur", "chaudiere", "fumee"], flux: [{ from: "chaudiere", to: "usine", kind: "power" }] }
        },
        {
          short: "Multiplier",
          chapter: "insight",
          title: "On multiplie, on ne devine pas",
          body: [
            "Émissions = donnée d’activité × facteur d’émission.",
            "Mille kilowattheures de gaz à 0,202 kg/kWh donnent 202 kg de CO₂e. Le calcul est trivial ; c’est la donnée d’activité qui coûte cher."
          ],
          values: { sources: 2, conso: 1000, total: 202 },
          changes: ["+ le total"],
          scene: { on: ["usine", "compteur", "chaudiere", "fumee"], flux: [{ from: "chaudiere", to: "usine", kind: "power" }] }
        },
        {
          short: "Rouler",
          chapter: "technique",
          title: "Ça roule aussi",
          body: [
            "Les véhicules de l’entreprise — voitures, camions, engins — relèvent de la combustion mobile. Même formule, mais le facteur s’applique au litre et non au kilowattheure.",
            "Un camion qui revient à vide compte autant qu’un camion chargé : c’est le carburant qui compte, pas la marchandise."
          ],
          values: { sources: 3, conso: 1000, total: 202 },
          changes: ["+ le camion"],
          scene: { on: ["usine", "compteur", "chaudiere", "fumee", "camion"], flux: [{ from: "camion", to: "usine", kind: "goods" }] }
        },
        {
          short: "Les oubliées",
          chapter: "problem",
          title: "Deux sources qu’on oublie",
          body: [
            "Les procédés industriels — calcination du clinker, métallurgie — libèrent du CO₂ par réaction chimique, sans rien brûler : le four ne consomme pas plus, c’est la roche qui se transforme.",
            "Et les fuites de fluides frigorigènes pèsent lourd pour quelques kilos : un kilogramme de R410A vaut plus d’une tonne de CO₂e."
          ],
          values: { sources: 4, conso: 1000, total: 202 },
          changes: ["+ le four", "+ la fuite"],
          callout: { kind: "problème", text: "Une fuite ne se voit pas et ne se facture pas : elle n’apparaît que si l’on suit les quantités de fluide rechargées. C’est la source la plus souvent omise d’un bilan." },
          scene: { on: ["usine", "compteur", "chaudiere", "fumee", "four", "fuite"] }
        }
      ],
      quiz: {
        question: "Le camion de l’entreprise brûle du gazole. Dans quel scope ?",
        options: ["Scope 1", "Scope 2", "Scope 3"],
        answer: 0
      }
    },

    /* ============================================================== SCOPE 2 */
    {
      id: "scope-2",
      module: "perimetre",
      num: "02",
      title: "Ce que produit l’énergie achetée",
      short: "Scope 2",
      summary: "Les émissions créées ailleurs pour fabriquer l’énergie que l’entreprise consomme.",
      minutes: 8,
      level: "débutant",
      metrics: [
        { key: "conso", label: "électricité achetée", unit: "kWh" },
        { key: "facteur", label: "facteur réseau", unit: "kg/kWh" },
        { key: "total", label: "émissions", unit: "t CO₂e" }
      ],
      legend: [["bolt", "électricité"], ["pylon", "réseau"], ["contract", "contrat"], ["steam", "chaleur"]],
      cast: {
        usine:   { kind: "prop", model: "usine", x: 6, y: 2, label: "Usine" },
        centrale:{ kind: "block", x: -8, y: 0, s: 3.6, h: 22, tone: "amber", glyph: "factory", label: ["Centrale", "au gaz"] },
        pylone:  { kind: "block", x: -1, y: 4, s: 1.6, h: 16, tone: "blue", glyph: "pylon", label: "Réseau" },
        contrat: { kind: "block", x: 4, y: -6, s: 2, h: 6, tone: "violet", glyph: "contract", label: "Contrat vert" },
        vapeur:  { kind: "block", x: 10, y: 8, s: 2, h: 8, tone: "rust", glyph: "steam", label: "Vapeur" },
        panache: { kind: "plume", x: -8, y: 0, tone: "slate", label: "CO₂" },
        metrique:{ kind: "tag", x: 2, y: 9, tone: "ink", label: "8 000 kWh" }
      },
      goals: [
        { text: "Voir que l’électricité a une origine", step: 2 },
        { text: "Distinguer location-based et market-based", step: 4 }
      ],
      steps: [
        {
          short: "La lampe",
          chapter: "setup",
          title: "La lampe ne fume pas",
          body: [
            "Une usine qui achète de l’électricité ne produit aucune émission sur son site. Pourtant cette énergie a bien été fabriquée quelque part.",
            "Le scope 2 sert exactement à ça : attribuer à celui qui la consomme une émission née chez quelqu’un d’autre."
          ],
          values: { conso: 0, facteur: 0, total: 0 },
          changes: ["+ l’usine", "+ le compteur"],
          scene: { on: ["usine", "metrique"] }
        },
        {
          short: "La centrale",
          chapter: "technique",
          title: "La centrale, elle, brûle",
          body: [
            "La production électrique consomme un combustible ou une autre source. Ces émissions naissent hors de l’entreprise mais existent à cause de sa demande.",
            "C’est le lien de causalité, pas le lieu, qui décide du scope."
          ],
          values: { conso: 8000, facteur: 0, total: 0 },
          changes: ["+ la centrale", "+ le panache"],
          scene: { on: ["usine", "metrique", "centrale", "panache"], flux: [{ from: "centrale", to: "pylone", kind: "power" }] }
        },
        {
          short: "Le réseau",
          chapter: "technique",
          title: "Personne ne mesure son électron",
          body: [
            "L’électricité voyage de la centrale à l’installation, et les électrons se mélangent sur le réseau. On ne peut donc pas dire d’où vient celle qu’on a consommée.",
            "On applique alors un facteur moyen, celui du réseau de la zone considérée."
          ],
          values: { conso: 8000, facteur: 0.58, total: 0 },
          changes: ["+ le pylône"],
          scene: { on: ["usine", "metrique", "centrale", "panache", "pylone"], flux: [{ from: "centrale", to: "pylone", kind: "power" }, { from: "pylone", to: "usine", kind: "power" }] }
        },
        {
          short: "Deux méthodes",
          chapter: "tradeoff",
          title: "Deux méthodes, deux réponses",
          body: [
            "Location-based : la moyenne du réseau. Market-based : le facteur du contrat que l’entreprise a signé, par exemple une garantie d’origine renouvelable.",
            "Le même kilowattheure peut donc valoir 0,58 kg ou 0,00 kg de CO₂e selon la méthode retenue."
          ],
          values: { conso: 8000, facteur: 0.58, total: 0 },
          changes: ["+ le contrat vert"],
          callout: { kind: "arbitrage", text: "Les deux méthodes ne s’additionnent jamais. On en choisit une, on la nomme, et on garde la même toute l’année — sinon les bilans ne sont plus comparables." },
          scene: { on: ["usine", "metrique", "centrale", "panache", "pylone", "contrat"], flux: [{ from: "centrale", to: "pylone", kind: "power" }, { from: "contrat", to: "usine", kind: "data" }] }
        },
        {
          short: "Le calcul",
          chapter: "insight",
          title: "Huit mille fois zéro virgule cinq huit",
          body: [
            "Huit mille kilowattheures au facteur réseau de 0,58 kg/kWh donnent 4,64 tonnes de CO₂e.",
            "C’est presque vingt-trois fois le scope 1 du même site : pour beaucoup d’activités, l’énergie achetée domine tout le reste."
          ],
          values: { conso: 8000, facteur: 0.58, total: 4.64 },
          changes: ["+ le total"],
          scene: { on: ["usine", "metrique", "centrale", "panache", "pylone"], flux: [{ from: "centrale", to: "pylone", kind: "power" }, { from: "pylone", to: "usine", kind: "power" }] }
        },
        {
          short: "Chaleur",
          chapter: "technique",
          title: "Vapeur, chaleur, froid",
          body: [
            "Le scope 2 ne s’arrête pas à l’électricité : la vapeur, la chaleur et le froid achetés suivent la même logique, chacun avec son facteur.",
            "Un réseau de chaleur urbain peut être très bas carbone ou pire que le gaz, selon ce qu’on y brûle."
          ],
          values: { conso: 8000, facteur: 0.58, total: 4.64 },
          changes: ["+ le réseau de vapeur"],
          scene: { on: ["usine", "metrique", "centrale", "panache", "pylone", "vapeur"], flux: [{ from: "vapeur", to: "usine", kind: "power" }] }
        }
      ],
      quiz: {
        question: "L’entreprise achète de la vapeur à un réseau urbain. Dans quel scope ?",
        options: ["Scope 1", "Scope 2", "Scope 3"],
        answer: 1
      }
    },

    /* ============================================================== SCOPE 3 */
    {
      id: "scope-3",
      module: "perimetre",
      num: "03",
      title: "Ce qui se passe chez les autres",
      short: "Scope 3",
      summary: "Toutes les autres émissions indirectes, chez les fournisseurs et les clients.",
      minutes: 10,
      level: "intermédiaire",
      metrics: [
        { key: "categories", label: "catégories" },
        { key: "transport", label: "transport amont", unit: "t.km" },
        { key: "total", label: "émissions", unit: "kg CO₂e" }
      ],
      legend: [["supplier", "fournisseur"], ["box", "produit"], ["client", "client"], ["bin", "fin de vie"]],
      cast: {
        fournisseur: { kind: "block", x: -10, y: -2, s: 3, h: 14, tone: "blue", glyph: "supplier", label: "Fournisseur" },
        usine:       { kind: "prop", model: "usine", x: 0, y: 2, label: "Usine" },
        client:      { kind: "block", x: 10, y: -2, s: 3, h: 12, tone: "violet", glyph: "client", label: "Client" },
        camionAmont: { kind: "figure", x: -8, y: -8, tone: "amber", glyph: "truck", label: "Transport amont" },
        camionAval:  { kind: "figure", x: 6, y: -6, tone: "amber", glyph: "truck", label: "Distribution" },
        produit:     { kind: "figure", x: 11, y: 8, tone: "rust", glyph: "box", label: "Produit vendu" },
        poubelle:    { kind: "figure", x: 4, y: 11, tone: "slate", glyph: "bin", label: "Fin de vie" },
        compteur:    { kind: "tag", x: -2, y: 10, tone: "ink", label: "15 catégories" }
      },
      goals: [
        { text: "Séparer amont et aval", step: 3 },
        { text: "Comprendre pourquoi rien ne se compte deux fois", step: 5 }
      ],
      steps: [
        {
          short: "Le reste",
          chapter: "setup",
          title: "Tout ce qui n’est ni vous ni votre énergie",
          body: [
            "Le scope 3 récupère tout le reste : ce que les fournisseurs émettent pour vous, et ce que les clients émettent avec vos produits.",
            "C’est la catégorie la plus difficile à mesurer, et souvent la plus grosse du bilan."
          ],
          values: { categories: 15, transport: 0, total: 0 },
          changes: ["+ le fournisseur", "+ le client"],
          scene: { on: ["fournisseur", "usine", "client", "compteur"] }
        },
        {
          short: "Amont",
          chapter: "technique",
          title: "Amont : ce qui entre",
          body: [
            "Achats de biens et services, biens d’équipement, transport amont, déchets, déplacements professionnels et domicile-travail, actifs loués en amont.",
            "Ce sont les catégories 1 à 8 du GHG Protocol."
          ],
          values: { categories: 15, transport: 1000, total: 0 },
          changes: ["+ le camion amont"],
          scene: { on: ["fournisseur", "usine", "client", "compteur", "camionAmont"], flux: [{ from: "camionAmont", to: "usine", kind: "goods" }] }
        },
        {
          short: "Aval",
          chapter: "technique",
          title: "Aval : ce qui sort",
          body: [
            "Transport et distribution aval, transformation et utilisation des produits vendus, fin de vie, actifs loués en aval, franchises, investissements.",
            "Ce sont les catégories 9 à 15 : elles ont lieu après que le produit a quitté l’entreprise."
          ],
          values: { categories: 15, transport: 1000, total: 0 },
          changes: ["+ le produit", "+ la fin de vie"],
          scene: { on: ["fournisseur", "usine", "client", "compteur", "camionAval", "produit", "poubelle"], flux: [{ from: "usine", to: "camionAval", kind: "goods" }, { from: "produit", to: "poubelle", kind: "co2" }] }
        },
        {
          short: "Quinze",
          chapter: "technique",
          title: "Quinze cases, une seule liste",
          body: [
            "Le GHG Protocol numérote ces catégories de 1 à 15 : achats, biens d’équipement, énergie amont, transport amont, déchets, déplacements professionnels, domicile-travail, actifs loués amont, transport aval, transformation, utilisation, fin de vie, actifs loués aval, franchises, investissements.",
            "Elles ne sont pas facultatives : une catégorie laissée de côté doit être justifiée comme non pertinente, pas simplement ignorée."
          ],
          values: { categories: 15, transport: 1000, total: 0 },
          changes: ["+ la liste des 15 catégories"],
          scene: { on: ["fournisseur", "usine", "client", "compteur"] }
        },
        {
          short: "Double comptage",
          chapter: "tradeoff",
          title: "La même tonne ne compte pas deux fois",
          body: [
            "Ce que votre fournisseur déclare en scope 1 devient votre scope 3. La même tonne de CO₂ ne se compte donc jamais deux fois dans un même bilan.",
            "C’est pourquoi un fournisseur qui vous transmet son bilan ne vous transmet pas ses émissions : vous les recomptez avec vos propres données d’activité."
          ],
          values: { categories: 15, transport: 1000, total: 0 },
          changes: ["+ la flèche fournisseur → vous"],
          callout: { kind: "arbitrage", text: "Additionner le scope 3 d’un fournisseur au sien et au vôtre est l’erreur la plus fréquente des bilans de groupe. Un périmètre, un propriétaire par émission." },
          scene: { on: ["fournisseur", "usine", "client", "compteur"], flux: [{ from: "fournisseur", to: "usine", kind: "co2" }] }
        },
        {
          short: "Le calcul",
          chapter: "insight",
          title: "Même formule, autre facteur",
          body: [
            "Mille tonnes-kilomètres de transport à 0,1 kg CO₂e par t.km donnent 100 kg de CO₂e.",
            "La formule ne change jamais. Ce qui change, c’est la donnée d’activité — litres, kilowattheures, tonnes-kilomètres, euros dépensés — et le facteur qu’on lui associe."
          ],
          values: { categories: 15, transport: 1000, total: 100 },
          changes: ["+ le total"],
          scene: { on: ["fournisseur", "usine", "client", "compteur", "camionAmont"], flux: [{ from: "camionAmont", to: "usine", kind: "goods" }] }
        }
      ],
      quiz: {
        question: "Le transport des matières premières vers l’usine relève de quel scope ?",
        options: ["Scope 1", "Scope 2", "Scope 3"],
        answer: 2
      }
    },

    /* ================================================================= MACF */
    {
      id: "macf-declaration",
      module: "macf",
      num: "01",
      title: "Le carbone qui traverse une frontière",
      short: "MACF",
      summary: "Déclarer les émissions incorporées dans un produit importé dans l’Union européenne.",
      minutes: 10,
      level: "avancé",
      metrics: [
        { key: "secteurs", label: "secteurs couverts" },
        { key: "production", label: "production", unit: "t" },
        { key: "intensite", label: "intensité", unit: "tCO₂e/t" }
      ],
      legend: [["border", "frontière"], ["factory", "installation"], ["stamp", "douane"], ["file", "preuves"]],
      cast: {
        installation: { kind: "block", x: -9, y: 0, s: 4, h: 18, tone: "rust", glyph: "factory", label: ["Installation", "hors UE"] },
        frontiere:    { kind: "block", x: 0, y: 2, s: 1.2, h: 24, tone: "slate", glyph: "border", label: "Frontière UE" },
        douane:       { kind: "block", x: 7, y: 0, s: 2.6, h: 12, tone: "blue", glyph: "stamp", label: "Douane" },
        produit:      { kind: "figure", x: -3, y: 6, tone: "amber", glyph: "box", label: "Ciment · acier" },
        preuves:      { kind: "figure", x: 9, y: 7, tone: "violet", glyph: "file", label: "Justificatifs" },
        intensite:    { kind: "tag", x: 7, y: 8, tone: "ink", label: "tCO₂e / t" }
      },
      goals: [
        { text: "Citer les six secteurs concernés", step: 2 },
        { text: "Savoir ce qu’est une intensité carbone", step: 6 }
      ],
      steps: [
        {
          short: "La frontière",
          chapter: "setup",
          title: "Qui importe, déclare",
          body: [
            "Le mécanisme d’ajustement carbone aux frontières — MACF, ou CBAM en anglais — demande à celui qui importe dans l’Union européenne de déclarer les émissions liées au produit, même si elles ont eu lieu à l’étranger.",
            "L’objectif n’est pas de taxer le carbone, mais d’éviter qu’un produit fabriqué sans contrainte climatique entre moins cher qu’un produit fabriqué avec."
          ],
          values: { secteurs: 6, production: 0, intensite: 0 },
          changes: ["+ l’installation", "+ la frontière"],
          scene: { on: ["installation", "frontiere", "douane"], flux: [{ from: "installation", to: "douane", kind: "goods" }] }
        },
        {
          short: "Six secteurs",
          chapter: "technique",
          title: "Six secteurs, pas plus",
          body: [
            "Ciment, fer et acier, aluminium, engrais, électricité, hydrogène.",
            "Le périmètre est volontairement étroit au démarrage : ce sont les produits dont les émissions sont les plus faciles à mesurer et les plus exposées à la concurrence internationale."
          ],
          values: { secteurs: 6, production: 0, intensite: 0 },
          changes: ["+ les six familles de produits"],
          scene: { on: ["installation", "frontiere", "douane", "produit"] }
        },
        {
          short: "L’installation",
          chapter: "technique",
          title: "Décrire l’installation",
          body: [
            "Chaque déclaration identifie l’entreprise et l’installation industrielle, le pays de production et le pays de destination.",
            "Sans cette traçabilité, aucune vérification n’est possible : une déclaration qu’on ne peut pas rattacher à une usine précise n’a aucune valeur."
          ],
          values: { secteurs: 6, production: 0, intensite: 0 },
          changes: ["+ la fiche d’identité"],
          scene: { on: ["installation", "frontiere", "douane", "produit"] }
        },
        {
          short: "Le produit",
          chapter: "technique",
          title: "Relier une tonne à une ligne de douane",
          body: [
            "Type de produit, code douanier CN, quantité produite et quantité exportée.",
            "C’est ce qui permet de rapprocher une déclaration carbone d’une déclaration en douane, et donc de contrôler qu’on ne déclare pas moins qu’on n’importe."
          ],
          values: { secteurs: 6, production: 1000, intensite: 0 },
          changes: ["+ le code douanier"],
          scene: { on: ["installation", "frontiere", "douane", "produit"], flux: [{ from: "installation", to: "douane", kind: "goods" }] }
        },
        {
          short: "Les intrants",
          chapter: "technique",
          title: "Rassembler ce qui entre dans le produit",
          body: [
            "Matières premières et précurseurs, consommation d’électricité et de combustibles, puis émissions directes et indirectes selon la méthode applicable.",
            "Un précurseur — le clinker pour le ciment, l’acier pour une pièce — apporte déjà du carbone : il faut éviter de le compter deux fois."
          ],
          values: { secteurs: 6, production: 1000, intensite: 0 },
          changes: ["+ les flux d’entrée"],
          scene: { on: ["installation", "frontiere", "douane", "produit", "preuves"], flux: [{ from: "installation", to: "produit", kind: "co2" }] }
        },
        {
          short: "L’intensité",
          chapter: "insight",
          title: "Le chiffre qui compte n’est pas un total",
          body: [
            "On ne déclare pas un total, mais des émissions incorporées par tonne de produit : les émissions spécifiques du produit.",
            "C’est ce ratio qui rend deux usines comparables, même si l’une produit dix fois plus que l’autre."
          ],
          values: { secteurs: 6, production: 1000, intensite: 0.8 },
          changes: ["+ le ratio affiché"],
          callout: { kind: "insight", text: "Un total élevé peut cacher une intensité correcte, et un petit site peut être très inefficace. Toujours rapporter à la production, jamais au chiffre brut." },
          scene: { on: ["installation", "frontiere", "douane", "produit", "intensite"], flux: [{ from: "produit", to: "intensite", kind: "data" }] }
        },
        {
          short: "Les preuves",
          chapter: "recap",
          title: "Prouver ce qu’on déclare",
          body: [
            "Documents justificatifs et rapports accompagnent la déclaration : factures d’énergie, relevés de production, analyses de matières premières.",
            "Une donnée non documentée n’est pas une donnée vérifiée. Le dossier de preuve fait partie de la déclaration, pas de ses annexes."
          ],
          values: { secteurs: 6, production: 1000, intensite: 0.8 },
          changes: ["+ le classeur de preuves"],
          scene: { on: ["installation", "frontiere", "douane", "produit", "intensite", "preuves"], flux: [{ from: "preuves", to: "douane", kind: "data" }] }
        }
      ],
      quiz: {
        question: "Quel indicateur est déclaré au MACF pour un produit ?",
        options: ["Les émissions totales du site", "Les émissions par tonne de produit", "La facture d’électricité"],
        answer: 1
      }
    }
  ],

  /* Facteurs d’émission : valeurs de travail, à remplacer par des sources datées.
     `category` = numéro de catégorie du Scope 3 (1 à 15), null sinon. */
  factors: [
    { scope: "s1", label: "Gaz naturel", unit: "kWh PCI", value: 0.202, category: null, verified: false },
    { scope: "s1", label: "Gazole (engins, camions)", unit: "litre", value: 2.68, category: null, verified: false },
    { scope: "s1", label: "Essence", unit: "litre", value: 2.31, category: null, verified: false },
    { scope: "s1", label: "Calcination (clinker)", unit: "tonne", value: 520, category: null, verified: false },
    { scope: "s1", label: "Fuite de R410A", unit: "kg", value: 1924, category: null, verified: false },
    { scope: "s1", label: "Fuite de R134a", unit: "kg", value: 1300, category: null, verified: false },
    { scope: "s2", label: "Électricité (réseau tunisien)", unit: "kWh", value: 0.58, category: null, verified: false },
    { scope: "s2", label: "Vapeur ou chaleur", unit: "kWh", value: 0.25, category: null, verified: false },
    { scope: "s2", label: "Froid", unit: "kWh", value: 0.19, category: null, verified: false },
    { scope: "s3", label: "Acier acheté", unit: "tonne", value: 2000, category: 1, verified: false },
    { scope: "s3", label: "Transport par camion", unit: "t.km", value: 0.1, category: 4, verified: false },
    { scope: "s3", label: "Déchets enfouis", unit: "tonne", value: 500, category: 5, verified: false },
    { scope: "s3", label: "Avion (professionnel)", unit: "passager.km", value: 0.15, category: 6, verified: false },
    { scope: "s3", label: "Voiture (domicile-travail)", unit: "km", value: 0.2, category: 7, verified: false },
    { scope: "s3", label: "Équipements achetés", unit: "1000 €", value: 400, category: 2, verified: false },
    { scope: "s3", label: "Amont de l’énergie", unit: "kWh", value: 0.1, category: 3, verified: false },
    { scope: "s3", label: "Locaux loués (amont)", unit: "m².an", value: 50, category: 8, verified: false },
    { scope: "s3", label: "Transport aval", unit: "t.km", value: 0.1, category: 9, verified: false },
    { scope: "s3", label: "Transformation des produits vendus", unit: "tonne", value: 100, category: 10, verified: false },
    { scope: "s3", label: "Utilisation des produits vendus", unit: "kWh", value: 0.58, category: 11, verified: false },
    { scope: "s3", label: "Fin de vie des produits", unit: "tonne", value: 200, category: 12, verified: false },
    { scope: "s3", label: "Actifs loués en aval", unit: "m².an", value: 50, category: 13, verified: false },
    { scope: "s3", label: "Franchises", unit: "kWh", value: 0.58, category: 14, verified: false },
    { scope: "s3", label: "Investissements", unit: "1000 €", value: 300, category: 15, verified: false }
  ]
};
