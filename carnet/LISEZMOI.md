# Carnet de diagnostic YOKK

En ligne sur **https://yokk-carnet.onrender.com** (site statique Render, publié depuis `carnet/static`).

La personne remplit le carnet sur son téléphone ; ses réponses sont gardées sur son appareil tant qu'elle n'a pas fini.

## Recevoir les réponses par e-mail et dans un Google Sheet (5 minutes, gratuit)

1. Ouvrez https://sheets.new et nommez le tableau « YOKK - Carnets de diagnostic ».
2. Menu **Extensions > Apps Script**. Effacez tout, collez le contenu de `apps-script/Code.gs`, enregistrez.
3. **Déployer > Nouveau déploiement**. Type : **Application Web**. Exécuter en tant que : **Moi**. Qui a accès : **Tout le monde**. Déployez et autorisez (« Paramètres avancés > Accéder au projet »).
4. Copiez l'URL qui finit par `/exec` et collez-la dans `static/config.js` (`window.CARNET_API = "…"`).

Ensuite, chaque carnet envoyé arrive dans votre boîte Gmail et dans l'onglet « reponses » du tableau.

Tant que l'URL n'est pas renseignée, le bouton final envoie les réponses sur WhatsApp au +33 6 17 56 63 42.
