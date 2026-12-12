# Ambiances de saison

Le site change d'ambiance tout seul au fil de l'année. Rien à faire au quotidien :
le script `assets/js/saisons.js` regarde la date du jour et choisit l'ambiance.

## Ce qui change

- **Page d'accueil** : des particules animées dans le grand bandeau (neige, pétales,
  lucioles, feuilles…), une pastille « L'hiver au Village », etc., et un bouton
  ⏸ pour mettre l'animation en pause (le choix est mémorisé sur l'appareil).
- **Toutes les pages** : la couleur du ciel dans l'en-tête et un petit décor
  (flocon, fleur, soleil, feuille…) à droite du titre.

Si la personne a activé « réduire les animations » dans son système, le décor
reste mais rien ne bouge.

## Le calendrier

| Ambiance | Quand | Animation |
|---|---|---|
| `hiver` | décembre → février | neige |
| `printemps` | mars → mai | pétales de fleurs |
| `ete` | juin → août | lucioles |
| `automne` | septembre → novembre | feuilles qui tombent |
| `lumieres` | 5 → 8 décembre | lumignons qui montent |
| `noel` | 18 → 30 décembre | neige et étincelles |
| `nouvel-an` | 31 décembre → 2 janvier | confettis |
| `terre` | 22 avril (Jour de la Terre) | graines et feuilles |
| `musique` | 21 juin (Fête de la musique) | notes de musique |

Les moments (`lumieres`, `noel`…) passent avant la saison.

## Modifier une date ou ajouter un moment

En haut de `assets/js/saisons.js`, le tableau `MOMENTS` liste les dates
(mois, jour) :

```js
{ id: 'lumieres', from: [12, 5], to: [12, 8] },
```

Les dates de la Fête des Lumières bougent un peu d'une année à l'autre : pensez
à les vérifier chaque automne.

Pour un nouveau moment, il faut aussi lui donner un texte (`LABELS`) et des
particules (`LAYERS`) dans le script, puis des couleurs et un décor dans
`assets/css/village-shared.css` (bloc « SAISONS »).

## Prévisualiser

Ajoutez `?saison=…` à l'adresse d'une page, par exemple :

- <https://cafe-levillage.org/?saison=automne>
- <https://cafe-levillage.org/agenda.html?saison=lumieres>
