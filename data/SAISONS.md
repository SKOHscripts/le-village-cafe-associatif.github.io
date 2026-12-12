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
| `lumieres` | 28 novembre → 10 décembre | lumignons qui montent |
| `noel` | 11 → 30 décembre | neige et étincelles |
| `nouvel-an` | 31 décembre → 10 janvier | confettis |
| `terre` | 12 → 26 avril (Jour de la Terre le 22) | graines et feuilles |
| `musique` | 10 → 24 juin (Fête de la musique le 21) | notes de musique |

Les moments (`lumieres`, `noel`…) passent avant la saison. Ils durent une à
trois semaines pour que les visiteurs aient le temps de les voir.

## Modifier une date ou ajouter un moment

En haut de `assets/js/saisons.js`, le tableau `MOMENTS` liste les dates
(mois, jour) :

```js
{ id: 'lumieres',  from: [11, 28], to: [12, 10] },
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
