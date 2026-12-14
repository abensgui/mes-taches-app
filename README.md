# Tableau des tâches QA — application

Petite application web (HTML, CSS, JavaScript, sans framework) pour une équipe de QA :

- **Compte par nom d'utilisateur** : on crée son compte une fois, puis on se connecte toujours avec ce nom ; la session reste ouverte jusqu'à « Se déconnecter ».
- **Tableau** en deux colonnes : **En cours** et **Terminées**. Tout le monde voit toutes les tâches.
- **Tâche** : titre, auteur (le QA connecté), date et heure de début, date et heure de fin. Tout le monde peut changer son statut ; seul l'auteur peut la supprimer.
- **Commentaires** : n'importe quel QA peut commenter n'importe quelle tâche ; chaque commentaire est signé.

Les tests automatisés (Cucumber + Playwright, rapport Allure) sont dans un dépôt séparé : **mes-taches-tests**.

## Limites (à connaître)

Il n'y a pas de serveur : comptes, tâches et commentaires sont enregistrés **dans le navigateur** (localStorage). Les QA qui utilisent le même navigateur partagent le tableau ; deux ordinateurs différents ont chacun leur propre tableau. Il n'y a pas de mot de passe. Pour un tableau commun à plusieurs postes, il faudra un back-end (base de données + API).

## Contenu

```
public/                      L'application (index.html, app.js, style.css) — c'est ce qui est déployé
scripts/serveur.mjs          Serveur statique local, sans dépendance
.github/workflows/ci-cd.yml  Tests → déploiement GitHub Pages → tests sur le site déployé
```

## Lancer en local

```bash
node scripts/serveur.mjs      # http://127.0.0.1:4173
```

## Pipeline (GitHub Actions)

À chaque push sur `main`, ou avec « Run workflow » dans l'onglet Actions :

1. **Tests avant déploiement** : appelle le workflow `tester-app.yml` du dépôt `mes-taches-tests`, qui lance tous les scénarios sur cette version de l'app.
2. **Déploiement GitHub Pages** : seulement si l'étape 1 réussit.
3. **Tests sur le site déployé** : appelle le même workflow avec l'URL publiée (`base_url`). Le pipeline échoue si un scénario échoue.

Rapports Allure et Playwright en artefacts des étapes 1 et 3. Sur une pull request : seulement l'étape 1.

Aucun secret n'est nécessaire : le dépôt de tests est public. Son adresse est écrite en entier dans `ci-cd.yml` (`uses: abensgui/mes-taches-tests/...@main`), car GitHub n'accepte pas de variable à cet endroit.
