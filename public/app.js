// Tableau des tâches QA — comptes par nom d'utilisateur, tâches En cours / Terminées, commentaires.
// Données dans le localStorage du navigateur (pas de serveur) : voir README, « Limites ».
(function () {
  'use strict';

  const CLE_DONNEES = 'tableau-qa:donnees';
  const CLE_SESSION = 'tableau-qa:session';
  const TITRE_MAX = 80;
  const COMMENTAIRE_MAX = 200;
  const FORMAT_NOM = /^[A-Za-z0-9._-]{3,20}$/;

  const STATUTS = { 'en-cours': 'En cours', terminee: 'Terminée' };

  const MESSAGES = {
    nomVide: "Saisis ton nom d'utilisateur.",
    nomInvalide: "Le nom d'utilisateur doit faire 3 à 20 caractères : lettres, chiffres, point, tiret ou tiret bas.",
    nomPris: "Ce nom d'utilisateur existe déjà. Connecte-toi avec.",
    compteInconnu: 'Compte introuvable. Crée d’abord ton compte.',
    titreVide: 'Saisis le titre de la tâche.',
    titreLong: `Le titre ne doit pas dépasser ${TITRE_MAX} caractères.`,
    datesManquantes: 'Indique la date de début et la date de fin.',
    finAvantDebut: 'La date de fin doit être après la date de début.',
  };

  // ---------- Stockage ----------
  function lire() {
    try {
      const d = JSON.parse(localStorage.getItem(CLE_DONNEES));
      if (d && Array.isArray(d.comptes) && Array.isArray(d.taches)) return d;
    } catch (e) { /* données illisibles : on repart de zéro */ }
    return { comptes: [], taches: [] };
  }
  function ecrire(d) { localStorage.setItem(CLE_DONNEES, JSON.stringify(d)); }
  function trouverCompte(d, nom) {
    return d.comptes.find((c) => c.toLowerCase() === nom.toLowerCase());
  }
  function identifiant() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  // ---------- Éléments ----------
  const $ = (id) => document.getElementById(id);
  const ecranConnexion = $('ecran-connexion');
  const ecranTableau = $('ecran-tableau');
  const champNom = $('nom-utilisateur');
  const erreurConnexion = $('erreur-connexion');
  const champTitre = $('titre-tache');
  const champDebut = $('debut-tache');
  const champFin = $('fin-tache');
  const erreurTache = $('erreur-tache');

  // ---------- Session ----------
  function utilisateur() { return localStorage.getItem(CLE_SESSION); }

  function afficher() {
    const nom = utilisateur();
    const d = lire();
    if (nom && trouverCompte(d, nom)) {
      ecranConnexion.hidden = true;
      ecranTableau.hidden = false;
      document.title = 'Tableau des tâches QA — ' + nom;
      $('utilisateur-courant').textContent = nom;
      dessinerTableau(d);
    } else {
      localStorage.removeItem(CLE_SESSION);
      ecranTableau.hidden = true;
      ecranConnexion.hidden = false;
      document.title = 'Tableau des tâches QA';
    }
  }

  function connecter(nom) {
    localStorage.setItem(CLE_SESSION, nom);
    champNom.value = '';
    erreurConnexion.textContent = '';
    afficher();
    champTitre.focus();
  }

  function nomSaisi() {
    const nom = champNom.value.trim();
    if (!nom) { erreurConnexion.textContent = MESSAGES.nomVide; return null; }
    if (!FORMAT_NOM.test(nom)) { erreurConnexion.textContent = MESSAGES.nomInvalide; return null; }
    return nom;
  }

  $('form-connexion').addEventListener('submit', (e) => {
    e.preventDefault();
    const nom = nomSaisi();
    if (!nom) return;
    const compte = trouverCompte(lire(), nom);
    if (!compte) { erreurConnexion.textContent = MESSAGES.compteInconnu; return; }
    connecter(compte); // garde la casse d'origine du compte
  });

  $('creer-compte').addEventListener('click', () => {
    const nom = nomSaisi();
    if (!nom) return;
    const d = lire();
    if (trouverCompte(d, nom)) { erreurConnexion.textContent = MESSAGES.nomPris; return; }
    d.comptes.push(nom);
    ecrire(d);
    connecter(nom);
  });

  $('deconnexion').addEventListener('click', () => {
    localStorage.removeItem(CLE_SESSION);
    afficher();
    champNom.focus();
  });

  // ---------- Tâches ----------
  $('form-tache').addEventListener('submit', (e) => {
    e.preventDefault();
    const titre = champTitre.value.trim();
    const debut = champDebut.value;
    const fin = champFin.value;
    let erreur = '';
    if (!titre) erreur = MESSAGES.titreVide;
    else if (titre.length > TITRE_MAX) erreur = MESSAGES.titreLong;
    else if (!debut || !fin) erreur = MESSAGES.datesManquantes;
    else if (fin <= debut) erreur = MESSAGES.finAvantDebut; // format AAAA-MM-JJTHH:MM : comparable en texte
    erreurTache.textContent = erreur;
    if (erreur) return;

    const d = lire();
    d.taches.push({
      id: identifiant(),
      titre,
      auteur: utilisateur(),
      debut,
      fin,
      statut: 'en-cours',
      commentaires: [],
    });
    ecrire(d);
    champTitre.value = '';
    champDebut.value = '';
    champFin.value = '';
    dessinerTableau(d);
    champTitre.focus();
  });

  function modifierTache(id, changement) {
    const d = lire();
    const t = d.taches.find((x) => x.id === id);
    if (!t) return;
    changement(t, d);
    ecrire(d);
    dessinerTableau(d);
  }

  // ---------- Affichage ----------
  function formaterDate(valeur) {
    // "2026-12-12T09:30" → "12/12/2026 09:30" (sans conversion de fuseau)
    const [date, heure] = valeur.split('T');
    const [a, m, j] = date.split('-');
    return `${j}/${m}/${a} ${heure}`;
  }

  function el(tag, attrs, texte) {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v));
    if (texte !== undefined) n.textContent = texte;
    return n;
  }

  function carteTache(t) {
    const nom = `« ${t.titre} »`;
    const li = el('li', { class: 'tache ' + t.statut, 'aria-label': t.titre, 'data-testid': 'tache' });

    li.append(el('h3', {}, t.titre));

    const infos = el('dl', { class: 'infos' });
    [['Créée par', t.auteur, 'auteur'], ['Début', formaterDate(t.debut), 'debut'], ['Fin', formaterDate(t.fin), 'fin']]
      .forEach(([libelle, valeur, testid]) => {
        infos.append(el('dt', {}, libelle), el('dd', { 'data-testid': testid }, valeur));
      });
    li.append(infos);

    // Statut : modifiable par tout le monde
    const idStatut = 'statut-' + t.id;
    const zoneStatut = el('div', { class: 'statut' });
    zoneStatut.append(el('label', { for: idStatut }, 'Statut'));
    const select = el('select', { id: idStatut, 'aria-label': `Statut de ${nom}` });
    Object.entries(STATUTS).forEach(([valeur, libelle]) => {
      const o = el('option', { value: valeur }, libelle);
      if (valeur === t.statut) o.selected = true;
      select.append(o);
    });
    select.addEventListener('change', () => {
      modifierTache(t.id, (x) => { x.statut = select.value; });
      const nouveau = document.getElementById(idStatut);
      if (nouveau) nouveau.focus();
    });
    zoneStatut.append(select);

    // Suppression : seulement par l'auteur
    if (t.auteur === utilisateur()) {
      const sup = el('button', { type: 'button', class: 'supprimer', 'aria-label': `Supprimer ${nom}` }, 'Supprimer');
      sup.addEventListener('click', () => {
        const d = lire();
        d.taches = d.taches.filter((x) => x.id !== t.id);
        ecrire(d);
        dessinerTableau(d);
      });
      zoneStatut.append(sup);
    }
    li.append(zoneStatut);

    // Commentaires : tout le monde peut commenter
    const zoneCom = el('div', { class: 'commentaires' });
    const titreCom = el('h4', {}, `Commentaires (${t.commentaires.length})`);
    zoneCom.append(titreCom);
    const liste = el('ul', { 'aria-label': `Commentaires de ${nom}` });
    t.commentaires.forEach((c) => {
      const item = el('li', { class: 'commentaire', 'data-testid': 'commentaire' });
      item.append(el('strong', { 'data-testid': 'commentaire-auteur' }, c.auteur), el('span', { 'data-testid': 'commentaire-texte' }, c.texte));
      liste.append(item);
    });
    zoneCom.append(liste);

    const form = el('form', { class: 'ligne', novalidate: '' });
    const champ = el('input', { type: 'text', maxlength: String(COMMENTAIRE_MAX), 'aria-label': `Commentaire sur ${nom}`, placeholder: 'Ajouter un commentaire' });
    const bouton = el('button', { type: 'submit', class: 'secondaire', 'aria-label': `Commenter ${nom}` }, 'Commenter');
    form.append(champ, bouton);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const texte = champ.value.trim();
      if (!texte) { champ.focus(); return; }
      modifierTache(t.id, (x) => { x.commentaires.push({ auteur: utilisateur(), texte }); });
    });
    zoneCom.append(form);
    li.append(zoneCom);

    return li;
  }

  function dessinerTableau(d) {
    ['en-cours', 'terminees'].forEach((colonne) => {
      const statut = colonne === 'en-cours' ? 'en-cours' : 'terminee';
      const taches = d.taches
        .filter((t) => t.statut === statut)
        .sort((a, b) => (a.debut < b.debut ? -1 : a.debut > b.debut ? 1 : 0));
      const ul = $('liste-' + colonne);
      ul.replaceChildren(...taches.map(carteTache));
      document.querySelector(`[data-testid="nombre-${colonne}"]`).textContent = String(taches.length);
      document.querySelector(`[data-vide="${colonne}"]`).hidden = taches.length > 0;
    });
  }

  // Un autre onglet a modifié les données : on se met à jour.
  window.addEventListener('storage', afficher);

  afficher();
})();
