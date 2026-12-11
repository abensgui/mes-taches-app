# Mes tâches — application

Petite application web de liste de tâches (HTML, CSS, JavaScript, sans framework) : ajouter, terminer, supprimer, filtrer, compter les tâches à faire. Les tâches sont gardées dans le navigateur.

Les tests automatisés sont dans un dépôt séparé : **mes-taches-tests**. Le pipeline de ce dépôt les récupère et les lance avant chaque déploiement.

## Contenu

```
public/                      L'application (index.html, app.js, style.css) — c'est ce qui est déployé
scripts/serveur.mjs          Serveur statique local, sans dépendance
.github/workflows/ci-cd.yml  Tests → déploiement GitHub Pages → smoke sur le site déployé
```

## Lancer en local

```bash
node scripts/serveur.mjs      # http://127.0.0.1:4173
```

## Pipeline (GitHub Actions)

À chaque push sur `main`, ou avec « Run workflow » dans l'onglet Actions :

1. **Tests Playwright** : récupère `mes-taches-tests` et lance les 14 tests sur cette version de l'app.
2. **Déploiement GitHub Pages** : seulement si l'étape 1 réussit.
3. **Tests après déploiement** : récupère à nouveau `mes-taches-tests` et lance les 14 tests sur l'URL publiée. Le pipeline échoue si un test échoue. Rapport HTML en artefact.

Sur une pull request : seulement l'étape 1.

Aucun secret n'est nécessaire : le dépôt de tests est public et lu par le jeton automatique du workflow.

Le dépôt de tests par défaut est `<même propriétaire>/mes-taches-tests`. Pour en utiliser un autre, créer la variable de dépôt `TESTS_REPO` (Settings › Secrets and variables › Actions › Variables), au format `propriétaire/nom`. Le dépôt de tests doit être public, ou accessible au jeton du workflow.
