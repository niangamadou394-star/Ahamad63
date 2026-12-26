# CRM YOKK : installation gratuite (5 minutes)

Le site est en ligne sur **https://yokk-crm.onrender.com**. Les données sont enregistrées dans un Google Sheet du compte YOKK (séparé de celui de Maison Tinado).

1. Ouvrez https://sheets.new et nommez le tableau « YOKK - CRM ».
2. Menu **Extensions > Apps Script**. Effacez tout le code, collez le contenu de `apps-script/Code.gs`.
3. Ligne `const CODE_ACCES = "CHANGER-MOI";` : remplacez CHANGER-MOI par le code de l'équipe. Enregistrez.
4. **Déployer > Nouveau déploiement**. Type : **Application Web**. Exécuter en tant que : **Moi**. Qui a accès : **Tout le monde**. Déployez et autorisez.
5. Copiez l'URL qui finit par `/exec` et collez-la dans `static/config.js`.

Chaque membre se connecte avec son prénom et le code. Le bandeau « en ligne », la vue Équipe et le bureau 3D montrent qui est connecté et ce qu'il consulte.

## Planner 2027 (inclus)

L'onglet **Planner 2027** est l'espace perso de chaque membre : objectifs et étapes, habitudes de la semaine, to-do perso, contenu (de l'idée au post), école, alternance et code de la route, repas avec la liste de courses automatique. Dans le bureau 3D, l'écran « Planner 2027 » du studio montre l'avancement : touchez-le pour l'ouvrir.

Les données du planner sont rangées dans la même feuille Google, collection « planner », une ligne par rubrique et par prénom. Attention : toute personne qui a le code d'accès peut techniquement les lire.

Si le serveur Apps Script était déjà installé avant l'ajout du planner, recollez `apps-script/Code.gs` puis faites **Déployer > Gérer les déploiements > Modifier > Nouvelle version**.
