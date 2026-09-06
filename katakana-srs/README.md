# Katakana SRS — Marc

Application web autonome (un seul fichier `index.html`) pour réviser les 46 katakana de base
par répétition espacée, reconstruite d'après le site `katakana-marc-srs`.

## Fonctionnement

- Le romaji est affiché (« Touche le katakana pour *ri* ») et l'on répond sur un clavier de 46 touches
  katakana mélangées à chaque carte. Un sens inverse (katakana → romaji) est disponible dans les réglages.
- Après chaque réponse, un encart donne la correction : kana → romaji, mnémo visuel, un mot du
  quotidien, un mot du numérique, et le délai avant la prochaine révision.
- Intervalles SRS : 10 min → 1 h → 1 j → 3 j → 7 j → 14 j → 30 j. Une erreur remet la carte à 10 minutes.
- Les cartes dues passent d'abord, puis les nouveaux katakana (quota quotidien réglable). Le katakana à deviner est tiré au hasard parmi les candidats, sans répéter le précédent.
- La grille « Progression » montre le niveau de chaque katakana (pas encore vu, en apprentissage,
  en révision, maîtrisé) et signale ceux à réviser maintenant.

## Sauvegarde

La progression est enregistrée dans le stockage local du navigateur. Publiée comme artefact claude.ai
avec la capacité `db`, elle est aussi synchronisée entre appareils. Les boutons « Exporter » et
« Importer » permettent de transférer une sauvegarde à la main.

## Utilisation

Ouvrir `index.html` dans un navigateur, aucune dépendance ni serveur nécessaire.
