# ADR 0026 : ce qui n'est pas encore disponible ne se voit que dans les versions publiques

Date : 2027-01-01. Statut : accepté (demande de l'utilisateur).

## Décision

- Un élément de l'interface déclare trois propriétés (`src/utils/availability.ts`) :
  - `finalTooltip` : son infobulle définitive ;
  - `unavailableTooltip` : celle qui annonce qu'il n'est pas encore disponible (absente : la définitive, suivie de « Arrive bientôt ») ;
  - `unavailable` : vrai tant qu'il n'est pas disponible.
- `unavailable` n'a d'effet visible que **variable dev désactivée** (versions publiques) : hachures et `unavailableTooltip`. En
  développement, l'élément montre son apparence et son infobulle définitives. Il reste sans effet au clic dans les deux cas.
- `CustomTooltip` accepte ces propriétés pour tout composant qu'il enveloppe ; `ApexButton` accepte `unavailable`. Le catalogue
  (`src/shell/fidele/catalogue.ts`) les donne à chaque commande et à chaque réglage, d'après leur état.
- Les hachures (`data-apex-soon`) ne sont jamais posées à la main : toujours par `unavailableMark`.

## Conséquences

- `content` et `description` de `CustomTooltip` restent la forme courte d'un élément toujours disponible.
- Un texte définitif qui manque reste vide (le titre seul s'affiche) : il est rédigé avec l'utilisateur, jamais inventé.
- « Sans objet pour cette machine » n'est pas « pas encore disponible » : ce texte s'affiche partout.
- Pour voir le rendu public : `cross-env VITE_APEX_DEV=false pnpm dev`, ou une compilation de production.
