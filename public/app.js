// Mes tâches : ajouter, terminer, supprimer, filtrer. Les tâches sont gardées dans le navigateur (localStorage).
(function () {
  'use strict';

  var CLE_STOCKAGE = 'mes-taches';
  var LONGUEUR_MAX = 80;

  var formulaire = document.getElementById('formulaire');
  var champ = document.getElementById('nouvelle-tache');
  var erreur = document.getElementById('erreur');
  var liste = document.getElementById('liste');
  var vide = document.getElementById('vide');
  var compteur = document.getElementById('compteur');
  var boutonsFiltre = document.querySelectorAll('[data-filtre]');

  var taches = charger();
  var filtre = 'toutes';

  function charger() {
    try {
      var donnees = JSON.parse(localStorage.getItem(CLE_STOCKAGE) || '[]');
      return Array.isArray(donnees) ? donnees : [];
    } catch (e) {
      return [];
    }
  }

  function enregistrer() {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(taches));
  }

  function afficherErreur(message) {
    erreur.textContent = message;
    champ.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function ajouter(texte) {
    var propre = texte.trim();
    if (propre === '') {
      afficherErreur('Saisis une tâche avant de l\'ajouter.');
      return false;
    }
    if (propre.length > LONGUEUR_MAX) {
      afficherErreur('La tâche ne doit pas dépasser ' + LONGUEUR_MAX + ' caractères.');
      return false;
    }
    taches.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), texte: propre, terminee: false });
    afficherErreur('');
    enregistrer();
    afficher();
    return true;
  }

  function basculer(id) {
    taches.forEach(function (t) { if (t.id === id) { t.terminee = !t.terminee; } });
    enregistrer();
    afficher();
  }

  function supprimer(id) {
    taches = taches.filter(function (t) { return t.id !== id; });
    enregistrer();
    afficher();
  }

  function visibles() {
    if (filtre === 'a-faire') { return taches.filter(function (t) { return !t.terminee; }); }
    if (filtre === 'terminees') { return taches.filter(function (t) { return t.terminee; }); }
    return taches;
  }

  function texteCompteur() {
    var restantes = taches.filter(function (t) { return !t.terminee; }).length;
    if (restantes === 0) { return 'Aucune tâche à faire'; }
    return restantes + (restantes === 1 ? ' tâche à faire' : ' tâches à faire');
  }

  function afficher() {
    liste.innerHTML = '';
    visibles().forEach(function (t) {
      var li = document.createElement('li');
      if (t.terminee) { li.className = 'terminee'; }

      var label = document.createElement('label');
      var caseACocher = document.createElement('input');
      caseACocher.type = 'checkbox';
      caseACocher.checked = t.terminee;
      caseACocher.addEventListener('change', function () { basculer(t.id); });
      var span = document.createElement('span');
      span.textContent = t.texte;
      label.appendChild(caseACocher);
      label.appendChild(span);

      var bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'supprimer';
      bouton.textContent = 'Supprimer';
      bouton.setAttribute('aria-label', 'Supprimer « ' + t.texte + ' »');
      bouton.addEventListener('click', function () { supprimer(t.id); });

      li.appendChild(label);
      li.appendChild(bouton);
      liste.appendChild(li);
    });

    vide.hidden = taches.length > 0;
    compteur.textContent = texteCompteur();
    boutonsFiltre.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-filtre') === filtre ? 'true' : 'false');
    });
  }

  formulaire.addEventListener('submit', function (evenement) {
    evenement.preventDefault();
    if (ajouter(champ.value)) {
      champ.value = '';
    }
    champ.focus();
  });

  boutonsFiltre.forEach(function (b) {
    b.addEventListener('click', function () {
      filtre = b.getAttribute('data-filtre');
      afficher();
    });
  });

  afficher();
})();
