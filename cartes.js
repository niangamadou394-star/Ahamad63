// Données du jeu « Cap ou pas cap ? », partagées par le jeu solo (2D et 3D) et le mode atelier.
// fx : t en k€, e/r en points, c en clients. tag : a audace, p prudence, h humain, v vision.
window.JEU = (() => {
const PROJ=[
 {id:'food',n:'Food truck',d:'Cuisine de rue, clients dès le 1er jour, gros frais.',s:{t:14,e:75,c:10,r:50},fixed:2.6,arpu:.22},
 {id:'app',n:'Application mobile',d:'Gros potentiel, peu de clients au départ.',s:{t:22,e:70,c:2,r:45},fixed:3.0,arpu:.33},
 {id:'shop',n:'Boutique artisanale en ligne',d:'Petits frais, croissance par la réputation.',s:{t:9,e:80,c:6,r:55},fixed:1.4,arpu:.18},
 {id:'agency',n:'Agence de conseil',d:'Peu de clients mais qui paient bien.',s:{t:10,e:70,c:3,r:50},fixed:1.6,arpu:.58}
];
const CAT={money:['i-money','Argent'],team:['i-team','Équipe'],client:['i-client','Clients'],product:['i-product','Produit'],life:['i-life','Vie perso'],event:['i-event','Imprévu'],start:['i-start','Lancement']};
const LAB={t:'Trésorerie',e:'Énergie',c:'Clients',r:'Réputation'};
// fx: t en k€, e/r en points, c en clients. tag: a audace, p prudence, h humain, v vision
const CARDS=[
 {id:'remise',cat:'client',t:'Le premier gros client',x:'Une entreprise locale veut travailler avec vous… à condition d\'obtenir 40 % de remise.',o:[
  {l:'J\'accepte, c\'est une vitrine',s:'Du volume, mais une marge écrasée',fx:{c:4,t:-1,r:2},tag:'a',res:'Le client est ravi… et il en parle à d\'autres qui veulent la même remise.',tip:'Une remise est plus facile à donner qu\'à reprendre. Préférez un geste limité dans le temps ou une contrepartie (témoignage, engagement de durée).'},
  {l:'Je tiens mon prix, j\'offre un bonus',s:'Valoriser plutôt que brader',fx:{c:2,r:5,e:-3},tag:'p',res:'Il hésite, puis signe. Votre prix devient une référence.',tip:'Défendre son prix, c\'est défendre sa valeur. Ajouter un service coûte souvent moins cher qu\'une remise.'}]},
 {id:'associe',cat:'team',t:'Un ami veut s\'associer',x:'Votre meilleur ami propose d\'investir 5 000 € et de vous rejoindre à mi-temps.',o:[
  {l:'Génial, on y va ensemble',s:'+5 k€ et du moral, sans pacte écrit',fx:{t:5,e:10},tag:'h',later:{in:4,id:'conflit'},res:'L\'ambiance est excellente. Pour l\'instant.',tip:'Associé ou pas, écrivez tout : rôles, temps de travail, sortie. Un pacte d\'associés protège surtout l\'amitié.'},
  {l:'Oui, mais avec un pacte d\'associés',s:'Plus lent, plus solide',fx:{t:5,e:4,r:2},tag:'p',res:'Deux soirées de discussion un peu gênantes… puis un cadre clair.',tip:'Les sujets qui fâchent se règlent mieux avant qu\'il y ait de l\'argent en jeu.'},
  {l:'Non merci, je reste seul',s:'Indépendance totale',fx:{e:-6},tag:'v',res:'Vous gardez 100 % du projet, et 100 % de la charge.',tip:'La solitude est le premier risque de l\'entrepreneur. Cherchez au moins un cercle de pairs ou un mentor.'}]},
 {id:'salon',cat:'client',t:'Le salon professionnel',x:'Un stand au grand salon régional coûte 2 000 €. Trois jours debout, des centaines de contacts.',o:[
  {l:'Je réserve le stand',s:'−2 k€, beaucoup d\'énergie',fx:{t:-2,e:-10,c:7,r:5},tag:'a',res:'Vous rentrez épuisé avec une pile de cartes de visite. Plusieurs signent.',tip:'Un salon se prépare avant (rendez-vous pris) et se rentabilise après (relance sous 48 h).'},
  {l:'J\'y vais en visiteur',s:'Gratuit, plus ciblé',fx:{e:-4,c:3},tag:'p',res:'Pas de stand, mais 6 vraies conversations avec les bons exposants.',tip:'Visiter un salon avec une liste de 10 personnes à rencontrer peut valoir un stand.'},
  {l:'Je reste concentré sur l\'atelier',s:'Pas de dépense',fx:{e:4},tag:'v',res:'Vous avancez sur le produit. Votre concurrent, lui, était au salon.',tip:'Le produit ne se vend pas tout seul : gardez toujours du temps pour la prospection.'}]},
 {id:'fatigue',cat:'life',t:'Le réveil difficile',x:'Trois semaines sans week-end. Ce matin, vous n\'arrivez plus à vous concentrer.',o:[
  {l:'Je prends une vraie semaine off',s:'Recharger les batteries',fx:{e:25,t:-.5,c:-1},tag:'h',res:'Vous revenez avec des idées claires et le sourire.',tip:'Votre énergie est un actif de l\'entreprise. Planifiez le repos comme un rendez-vous client.'},
  {l:'Je serre les dents',s:'Les clients n\'attendent pas',fx:{e:-14,t:1},tag:'a',res:'Vous tenez. Mais vous faites deux erreurs sur une commande.',tip:'L\'épuisement ne prévient pas. Fixez-vous une limite d\'heures hebdomadaire et tenez-la.'}]},
 {id:'pret',cat:'money',t:'Le banquier vous rappelle',x:'Votre banque vous propose un prêt de 15 000 € sur 4 ans. Remboursement : 400 € par mois.',o:[
  {l:'Je signe',s:'+15 k€ maintenant, charges en hausse',fx:{t:15,e:5},fixed:.4,tag:'a',res:'La trésorerie respire. Les mensualités commencent le mois prochain.',tip:'Emprunter pour investir (matériel, stock qui tourne) est sain. Emprunter pour boucher des trous ne fait que les déplacer.'},
  {l:'Je demande un prêt d\'honneur',s:'Sans intérêt, plus petit',fx:{t:6,e:-4,r:3},fixed:.1,tag:'p',res:'Un comité vous écoute, vous challenge… et dit oui. Bonus : un réseau.',tip:'Les réseaux d\'accompagnement (prêts d\'honneur, incubateurs) apportent autant de conseils que d\'argent.'},
  {l:'Non, je finance par mes ventes',s:'Aucune dette',fx:{},tag:'v',res:'Croissance plus lente, mais vous ne devez rien à personne.',tip:'L\'autofinancement est sûr, mais vérifiez qu\'il ne vous empêche pas de saisir une opportunité.'}]},
 {id:'concu',cat:'client',t:'Le concurrent casse les prix',x:'Un nouveau concurrent arrive en ville avec des prix 30 % moins chers que les vôtres.',o:[
  {l:'Je baisse aussi mes prix',s:'Garder les clients à tout prix',fx:{c:1,t:-2,r:-4},tag:'p',res:'Vous gardez vos clients, mais vous travaillez plus pour gagner moins.',tip:'Une guerre des prix se gagne avec des coûts plus bas, rarement avec du courage.'},
  {l:'Je mise sur la différence',s:'Qualité, service, histoire',fx:{r:8,e:-6,c:-1},tag:'v',later:{in:2,id:'fideles'},res:'Quelques clients partent. Ceux qui restent vous adorent.',tip:'Demandez-vous : pourquoi mes clients m\'ont-ils choisi ? Puis renforcez exactement ça.'}]},
 {id:'influ',cat:'client',t:'L\'influenceuse',x:'Une influenceuse (40 000 abonnés) propose une publication sur votre projet pour 1 500 €.',o:[
  {l:'Je tente le coup',s:'Pari risqué',fx:{t:-1.5,e:-2},tag:'a',risk:{p:.5,win:{c:9,r:6},lose:{r:-2},w:'Jackpot ! Sa communauté accroche, les commandes affluent.',f:'Beaucoup de likes, presque aucune vente. Son audience ne vous ressemblait pas.'},tip:'Avant de payer, demandez des chiffres réels (ventes générées, statistiques) et testez petit.'},
  {l:'Je propose un échange produit',s:'Pas d\'argent, moins d\'engagement',fx:{t:-.2,c:2,r:2},tag:'p',res:'Elle accepte une story. Résultat modeste mais rentable.',tip:'Les micro-influenceurs proches de votre cible convertissent souvent mieux que les gros comptes.'},
  {l:'Non, je soigne mes clients actuels',s:'Le bouche-à-oreille d\'abord',fx:{r:3,e:-2},tag:'h',res:'Vous envoyez un petit mot à chaque client. Deux vous recommandent.',tip:'Un client satisfait qui recommande coûte zéro et convertit mieux que n\'importe quelle pub.'}]},
 {id:'renfort',cat:'team',t:'Besoin de renfort',x:'Vous êtes débordé. Les commandes s\'accumulent.',o:[
  {l:'Un stagiaire motivé',s:'Peu cher, à former',fx:{t:-.6,e:8,c:1},tag:'h',res:'Il apprend vite et apporte des idées fraîches sur les réseaux sociaux.',tip:'Un stagiaire n\'est pas une main-d\'œuvre gratuite : prévoyez du temps pour l\'encadrer.'},
  {l:'Un freelance expérimenté',s:'Efficace tout de suite',fx:{t:-2,c:4,e:5},tag:'a',res:'Livré en temps et en heure. Les clients ne voient pas la différence.',tip:'Externaliser les tâches hors cœur de métier libère du temps pour ce que vous seul savez faire.'},
  {l:'Je m\'organise mieux, seul',s:'Outils, priorités, refus',fx:{e:-8,t:.5},tag:'p',res:'Vous refusez deux commandes et automatisez vos factures.',tip:'Savoir dire non à un client est une compétence. Gardez les 20 % de clients qui font 80 % du résultat.'}]},
 {id:'avis',cat:'client',t:'L\'avis assassin',x:'Un client mécontent publie un avis 1 étoile très détaillé. Il a en partie raison.',o:[
  {l:'Je réponds publiquement et je répare',s:'Excuses + geste commercial',fx:{t:-.3,r:7,e:-3},tag:'h',res:'Il modifie son avis en 4 étoiles. Les lecteurs voient une entreprise qui assume.',tip:'Une plainte bien traitée crée souvent un client plus fidèle qu\'avant le problème.'},
  {l:'Je me défends point par point',s:'J\'ai mes raisons',fx:{r:-6,e:-5},tag:'a',res:'La discussion s\'envenime en commentaires. Mauvaise vitrine.',tip:'En public, on ne gagne jamais un débat contre un client. On reconnaît, on propose, on passe en privé.'},
  {l:'J\'ignore',s:'Ça passera',fx:{r:-9},tag:'p',res:'L\'avis reste en haut de votre fiche pendant des mois.',tip:'Le silence est lu comme de l\'indifférence. Répondez à tous les avis, même les bons.'}]},
 {id:'pivot',cat:'product',t:'Le signal faible',x:'Un tiers de vos clients vous demande un service que vous ne proposez pas. Il est plus rentable.',o:[
  {l:'Je pivote vers ce nouveau service',s:'Tout changer',fx:{e:-8,t:-1},tag:'v',risk:{p:.6,win:{c:8,r:4,t:3},lose:{c:-3,r:-3},w:'Bien vu : le marché vous attendait là.',f:'Le nouveau service plaît moins que prévu, et vous avez perdu des fidèles.'},tip:'Avant de pivoter, testez : une offre, une page, 10 clients. Les données valent mieux que l\'intuition.'},
  {l:'Je teste à petite échelle',s:'Une offre pilote',fx:{e:-4,c:3,t:1},tag:'p',res:'Le pilote fonctionne. Vous avez des preuves pour décider.',tip:'Le meilleur entrepreneur n\'est pas celui qui prend le plus de risques, mais celui qui les réduit en testant.'},
  {l:'Je garde mon cap',s:'Focus',fx:{r:2},tag:'v',res:'Vous restez fidèle à votre idée de départ.',tip:'Garder le cap est une force… tant que vous écoutez ce que le marché vous dit.'}]},
 {id:'concours',cat:'money',t:'Le concours d\'innovation',x:'Un concours régional offre 10 000 € et de la visibilité. Le dossier demande 20 heures de travail.',o:[
  {l:'Je candidate',s:'20 heures, pari',fx:{e:-10},tag:'a',risk:{p:.4,win:{t:10,r:10},lose:{r:2},w:'Lauréat ! Chèque, photo dans le journal, et votre pitch est enfin clair.',f:'Pas retenu. Mais votre dossier vous sert de business plan tout neuf.'},tip:'Même perdu, un dossier de candidature oblige à clarifier sa stratégie. Recyclez-le.'},
  {l:'Pas le temps',s:'Je reste sur le terrain',fx:{c:2},tag:'p',res:'Vous consacrez ces 20 heures à vendre.',tip:'Comparez toujours le temps investi au gain possible et à sa probabilité.'}]},
 {id:'exclu',cat:'client',t:'Le contrat XXL',x:'Une grande enseigne veut 50 % de votre production pendant 6 mois. Paiement à 60 jours.',o:[
  {l:'Je signe',s:'Gros volume, trésorerie tendue',fx:{c:8,t:-4,e:-5},tag:'a',later:{in:2,id:'paiement'},res:'Vous lancez la production. L\'argent arrivera… dans deux mois.',tip:'Le chiffre d\'affaires n\'est pas la trésorerie. Un gros contrat mal financé peut tuer une jeune entreprise.'},
  {l:'Je négocie : acompte de 30 %',s:'Sécuriser le cash',fx:{c:5,t:2,e:-4},tag:'p',res:'Ils grimacent mais acceptent. Vous dormez mieux.',tip:'Acompte, paiement à 30 jours, affacturage : négociez le délai de paiement autant que le prix.'},
  {l:'Je refuse : trop de dépendance',s:'Garder ma liberté',fx:{r:2},tag:'v',res:'Vous évitez de mettre tous vos œufs dans le même panier.',tip:'Règle utile : aucun client ne devrait dépasser 30 % de votre chiffre d\'affaires.'}]},
 {id:'impaye',cat:'money',t:'La facture qui traîne',x:'Un client vous doit 3 000 € depuis 45 jours et ne répond plus.',o:[
  {l:'Je l\'appelle, gentiment',s:'Relance humaine',fx:{e:-3},tag:'h',risk:{p:.7,win:{t:3},lose:{t:1},w:'Il s\'excuse : la facture était perdue. Virement le lendemain.',f:'Il ne paie qu\'un tiers pour l\'instant, le reste « bientôt ».'},tip:'Un appel aimable règle la majorité des retards. Envoyez vos factures tout de suite et relancez à J+1.'},
  {l:'Mise en demeure immédiate',s:'Fermeté',fx:{t:3,r:-4,c:-1},tag:'a',res:'Vous êtes payé. Vous ne retravaillerez jamais avec lui.',tip:'La fermeté est parfois nécessaire, mais escaladez par étapes : mail, appel, lettre, puis recours.'},
  {l:'J\'attends',s:'Pas de vagues',fx:{e:-5},tag:'p',res:'Toujours rien. Le stress monte.',tip:'Un impayé ne se règle jamais tout seul. Le temps joue contre vous.'}]},
 {id:'reseaux',cat:'client',t:'Les réseaux sociaux',x:'Tout le monde vous dit qu\'il faut « être présent sur les réseaux ». Comment vous y prenez-vous ?',o:[
  {l:'Je publie chaque jour moi-même',s:'Gratuit mais chronophage',fx:{e:-10,c:3,r:4},tag:'h',res:'Votre authenticité plaît. Votre agenda, moins.',tip:'Mieux vaut 2 publications utiles par semaine, tenues dans la durée, qu\'un sprint quotidien abandonné.'},
  {l:'Pub payante ciblée (1 000 €)',s:'Rapide et mesurable',fx:{t:-1,c:5},tag:'a',res:'Les clics arrivent. Vous apprenez à lire vos statistiques.',tip:'Fixez un coût d\'acquisition maximum par client avant de lancer une campagne.'},
  {l:'Un seul canal, bien choisi',s:'Là où sont mes clients',fx:{c:2,r:3,e:-3},tag:'v',res:'Vous concentrez vos efforts. Ça paie doucement.',tip:'Votre client idéal n\'est pas partout. Trouvez où il passe son temps et soyez-y excellent.'}]},
 {id:'famille',cat:'life',t:'Conflit d\'agenda',x:'Le même samedi : l\'anniversaire de votre enfant et un rendez-vous avec un prospect important.',o:[
  {l:'Je choisis la famille',s:'Je propose une autre date au prospect',fx:{e:12},tag:'h',risk:{p:.7,win:{c:2},lose:{c:-1},w:'Le prospect apprécie votre honnêteté et décale volontiers.',f:'Le prospect est parti chez un concurrent. Tant pis : souvenir précieux.'},tip:'Un projet qui détruit votre vie personnelle n\'est pas un projet durable.'},
  {l:'Je choisis le prospect',s:'Les affaires d\'abord',fx:{e:-12,c:3,t:1},tag:'a',res:'Vous signez. Mais vous avez raté le gâteau.',tip:'Bloquez dans votre agenda les moments importants avant que les clients ne les prennent.'}]},
 {id:'fournisseur',cat:'money',t:'Le fournisseur augmente',x:'Votre principal fournisseur annonce +15 % sur ses tarifs dès le mois prochain.',o:[
  {l:'Je négocie',s:'Engagement de volume contre prix',fx:{e:-4},tag:'a',risk:{p:.55,win:{t:1},lose:{t:-1},w:'Il accepte de limiter la hausse à 5 % contre un engagement annuel.',f:'Il ne bouge pas. Vous encaissez la hausse.'},tip:'Une négociation se prépare : connaissez vos alternatives avant d\'entrer dans la pièce.'},
  {l:'Je change de fournisseur',s:'Chercher mieux',fx:{e:-8,t:.5,r:-2},tag:'v',res:'Moins cher, mais la qualité est un peu différente. Quelques remarques de clients.',tip:'Ne dépendez jamais d\'un seul fournisseur critique : ayez toujours un plan B identifié.'},
  {l:'Je répercute sur mes prix',s:'Transparence',fx:{t:.5,c:-1,r:1},tag:'p',res:'Vous expliquez la hausse à vos clients. La plupart comprennent.',tip:'Les clients acceptent mieux une hausse expliquée qu\'une baisse de qualité silencieuse.'}]},
 {id:'cdi',cat:'team',t:'Premier salarié',x:'Les affaires tournent. Vous pourriez embaucher votre premier salarié en CDI.',o:[
  {l:'J\'embauche',s:'Charges fixes en hausse',fx:{t:-2,e:12,c:5},fixed:.9,tag:'h',res:'Une nouvelle énergie dans l\'équipe. Et une fiche de paie à assurer chaque mois.',tip:'Avant d\'embaucher, vérifiez que vous pouvez payer ce salaire 6 mois même sans nouveau client.'},
  {l:'Contrat court d\'abord',s:'Tester la relation',fx:{t:-1,e:6,c:3},tag:'p',res:'Trois mois pour voir. Bon début.',tip:'Recrutez sur le savoir-être, formez sur le savoir-faire.'},
  {l:'Pas encore',s:'Trop tôt',fx:{e:-8},tag:'v',res:'Vous gardez la structure légère, mais vous êtes seul face à tout.',tip:'Repousser une embauche nécessaire, c\'est souvent freiner sa propre croissance.'}]},
 {id:'mentor',cat:'team',t:'Une main tendue',x:'Une cheffe d\'entreprise expérimentée propose de vous accompagner 2 heures par mois, bénévolement.',o:[
  {l:'J\'accepte avec joie',s:'Du temps, de la sagesse',fx:{e:5,r:4},tag:'h',later:{in:3,id:'reseau'},res:'Premier rendez-vous : elle pointe trois angles morts en une heure.',tip:'Se faire accompagner n\'est pas un aveu de faiblesse. Les entreprises accompagnées survivent plus souvent.'},
  {l:'Je n\'ai pas le temps',s:'Je fonce',fx:{e:-2},tag:'a',res:'Vous continuez seul, à l\'instinct.',tip:'Deux heures de recul par mois peuvent faire gagner des semaines d\'erreurs.'}]},
 {id:'mvp',cat:'product',t:'La nouvelle idée',x:'Vous avez une idée de nouveau produit. Comment la lancer ?',o:[
  {l:'Version simple en 2 semaines',s:'Lancer vite, améliorer ensuite',fx:{e:-5,c:3,r:-1},tag:'v',res:'C\'est imparfait, mais des clients l\'achètent et vous disent quoi améliorer.',tip:'« Si vous n\'avez pas honte de la première version, vous avez lancé trop tard. »'},
  {l:'Produit parfait en 3 mois',s:'Ne rien laisser au hasard',fx:{e:-8,t:-2,r:5},tag:'p',res:'C\'est superbe. Mais personne ne l\'a encore testé.',tip:'La perfection avant le marché, c\'est parier sur des suppositions. Faites tester tôt.'},
  {l:'Je demande d\'abord à 10 clients',s:'Valider le besoin',fx:{e:-3,c:1,r:2},tag:'h',res:'Ils ne veulent pas exactement ça… mais ils vous disent ce qu\'ils veulent.',tip:'Écoutez les problèmes de vos clients, pas leurs solutions.'}]},
 {id:'compta',cat:'money',t:'La pile de papiers',x:'Trois mois de factures non classées. La déclaration de TVA approche.',o:[
  {l:'Je prends un expert-comptable',s:'1 200 € par an',fx:{t:-1.2,e:8},tag:'p',res:'Vous déposez tout chez lui. Il trouve même des frais oubliés.',tip:'Déléguer la compta, c\'est acheter du temps et de la tranquillité. Gardez quand même un œil sur vos chiffres chaque mois.'},
  {l:'Je fais tout moi-même ce week-end',s:'Gratuit',fx:{e:-14},tag:'a',risk:{p:.6,win:{},lose:{t:-1},w:'Tout est en ordre. Épuisant, mais fait.',f:'Une erreur de déclaration vous coûte une pénalité.'},tip:'Un tableau de bord simple (cash, ventes, charges) mis à jour chaque semaine vaut mieux qu\'un rattrapage annuel.'}]},
 {id:'media',cat:'client',t:'Le journal local',x:'La journaliste du quotidien régional veut faire un portrait de vous.',o:[
  {l:'Oui, et je prépare mon message',s:'3 idées clés à faire passer',fx:{r:10,c:3,e:-4},tag:'a',res:'Bel article. Votre boulangère vous reconnaît.',tip:'Préparez toujours votre histoire en 3 phrases : le problème, votre solution, pourquoi vous.'},
  {l:'Non, je suis trop timide',s:'Rester discret',fx:{e:3},tag:'p',res:'L\'article parle d\'un autre projet.',tip:'La visibilité gratuite est rare. Entraînez-vous à pitcher : ça s\'apprend.'}]},
 {id:'prix',cat:'money',t:'Augmenter ses prix ?',x:'Vous êtes moins cher que le marché et vous travaillez beaucoup pour peu de marge.',o:[
  {l:'+20 % pour tout le monde',s:'Coup de poing',fx:{e:-3},tag:'a',risk:{p:.6,win:{t:3,r:2},lose:{c:-4,t:1},w:'Presque personne ne part. Vous auriez dû le faire avant.',f:'Plusieurs clients partent. Ceux qui restent paient mieux.'},tip:'Annoncez une hausse à l\'avance et justifiez-la par la valeur apportée.'},
  {l:'Hausse pour les nouveaux clients',s:'Progressif',fx:{t:1,r:1},tag:'p',res:'Les anciens gardent leur prix, les nouveaux paient le juste prix.',tip:'Tester un nouveau prix sur les nouveaux clients est une façon douce de trouver son prix.'},
  {l:'Je garde mes prix',s:'Rester accessible',fx:{c:2,e:-5},tag:'h',res:'Vos clients sont contents. Votre compte en banque, moins.',tip:'Un prix trop bas envoie un message : « ce n\'est pas très précieux ».'}]}
];
const LATER={
 conflit:{cat:'team',t:'Tension avec votre associé',x:'Votre ami travaille beaucoup moins que prévu, mais veut la moitié des décisions.',o:[
  {l:'On pose tout sur la table',s:'Discussion franche',fx:{e:-8,r:2},tag:'h',res:'Discussion difficile, mais vous écrivez enfin les règles.',tip:'Les conflits d\'associés sont l\'une des premières causes d\'échec. Le pacte d\'associés, c\'est maintenant ou jamais.'},
  {l:'Je rachète ses parts',s:'−6 k€, liberté retrouvée',fx:{t:-6,e:6},tag:'a',res:'Vous vous serrez la main. L\'amitié est sauve, de justesse.',tip:'Prévoyez toujours une clause de sortie : qui rachète, à quel prix, comment.'}]},
 paiement:{cat:'event',t:'Le gros client paie… enfin',auto:{t:9,r:2},res:'Les 60 jours sont passés : le paiement de l\'enseigne arrive.'},
 fideles:{cat:'event',t:'Vos fans parlent de vous',auto:{c:5,r:4},res:'Votre différence a fait son chemin : les clients fidèles en ramènent d\'autres.'},
 reseau:{cat:'event',t:'Votre mentor ouvre son carnet',auto:{c:4,r:3},res:'Votre mentor vous présente à deux clients potentiels. L\'un signe.'}
};
const EVENTS=[
 {t:'Bouche-à-oreille',fx:{c:4},res:'Un client enthousiaste vous recommande à tout son réseau.'},
 {t:'Panne d\'ordinateur',fx:{t:-1,e:-4},res:'Disque dur mort. Vous aviez une sauvegarde… presque complète.'},
 {t:'Météo capricieuse',fx:{c:-2,e:-3},res:'Un mois pluvieux, les ventes ralentissent.'},
 {t:'Publication virale',fx:{r:7,c:3},res:'Une vidéo de votre activité fait 50 000 vues.'},
 {t:'Petit coup de froid',fx:{e:-10},res:'Une grippe vous cloue au lit 4 jours.'},
 {t:'Remboursement surprise',fx:{t:1.5},res:'Un trop-perçu de charges vous est remboursé.'},
 {t:'Client perdu',fx:{c:-2},res:'Un client fidèle déménage à l\'autre bout de la France.'},
 {t:'Message de remerciement',fx:{e:8},res:'Une cliente vous écrit que votre travail a changé sa journée.'}
];
const PROF={a:['Le funambule audacieux','Vous foncez, vous tentez, vous provoquez la chance. Pensez à mettre un filet sous le fil : tests, trésorerie de sécurité, contrats écrits.'],p:['Le stratège prudent','Vous sécurisez avant d\'avancer. Une force pour durer ; osez parfois un pari mesuré pour saisir une opportunité.'],h:['Le bâtisseur humain','Clients, équipe, entourage : vous misez sur les relations. Veillez à ce que la gentillesse n\'écrase pas vos marges.'],v:['Le visionnaire produit','Vous gardez le cap sur votre idée et votre différence. Vérifiez régulièrement que le marché vous suit.']};
// En atelier, la tension entre associés se règle d'elle-même (pas de décision en plus pour une seule équipe).
LATER.conflit.atelier={fx:{e:-8,t:-3},res:'Pas de pacte d\'associés : votre ami travaille moins que prévu et réclame la moitié des décisions. Il faut racheter ses parts.'};
return {PROJ,CAT,LAB,CARDS,LATER,EVENTS,PROF};
})();
