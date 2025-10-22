# Visualisation des Géodésiques de Schwarzschild

Simulation interactive des trajectoires de particules autour d'un trou noir selon la métrique de Schwarzschild en relativité générale.

![Schwarzschild Geodesics](https://img.shields.io/badge/physics-general_relativity-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## Description

Ce projet simule les trajectoires de particules massives autour d'un trou noir de Schwarzschild. Il utilise l'équation de Binet pour calculer les géodésiques et affiche de manière interactive différents types d'orbites:

- **Orbites elliptiques stables** - particules liées au trou noir
- **Orbites circulaires** - orbites parfaitement circulaires
- **Précession** - similaire à l'avance du périhélie de Mercure
- **Trajectoires hyperboliques** - particules en passage
- **Spirales entrantes** - particules capturées par le trou noir

## Démarrage rapide

### Option 1: Fichier HTML autonome (recommandé pour tester)

Ouvrez simplement `index.html` dans votre navigateur web. Aucune installation requise!

```bash
# Dans votre terminal
open index.html  # macOS
xdg-open index.html  # Linux
start index.html  # Windows
```

### Option 2: Composant React

Importez le composant dans votre application React:

```jsx
import SchwarzschildGeodesic from './SchwarzschildGeodesic';

function App() {
  return <SchwarzschildGeodesic />;
}
```

## Fonctionnalités

### Contrôles interactifs

- **Énergie (E)**: Détermine le type d'orbite
  - E < 1: orbites liées (elliptiques)
  - E = 1: orbites paraboliques
  - E > 1: orbites hyperboliques

- **Moment angulaire (L)**: Affecte la forme et la taille de l'orbite
  - Faible L: orbites plus serrées, risque de capture
  - Grand L: orbites plus larges, plus stables

- **Position initiale (r₀)**: Distance de départ en unités de masse M du trou noir

- **Nombre de pas**: Contrôle la longueur de la trajectoire simulée

### Éléments visuels

- **Horizon des événements** (orange): r = 2M - le rayon de Schwarzschild
- **Sphère de photons** (jaune pointillé): r = 3M - où les photons peuvent orbiter
- **ISCO** (bleu pointillé): r = 6M - orbite circulaire stable la plus proche (Innermost Stable Circular Orbit)

### Configurations prédéfinies

Le programme inclut 5 configurations intéressantes à tester:

1. **Orbite elliptique stable**: E = 0.98, L = 3.9, r₀ = 8M
2. **Orbite circulaire**: E = 0.94, L = 4.5, r₀ = 10M
3. **Précession**: E = 0.96, L = 4.2, r₀ = 9M (comme Mercure)
4. **Passage hyperbolique**: E = 1.05, L = 4.5, r₀ = 12M
5. **Spirale entrante**: E = 0.90, L = 3.5, r₀ = 8M

## Physique derrière la simulation

### Métrique de Schwarzschild

La métrique de Schwarzschild décrit la géométrie de l'espace-temps autour d'un trou noir sphérique et non-rotatif:

```
ds² = -(1 - rs/r)dt² + (1 - rs/r)⁻¹dr² + r²(dθ² + sin²θ dφ²)
```

où `rs = 2GM/c²` est le rayon de Schwarzschild.

### Équation de Binet

Pour simplifier les calculs, on utilise l'équation de Binet avec u = 1/r:

```
d²u/dφ² + u = M/L² + 3Mu²
```

Cette équation différentielle du second ordre est résolue numériquement avec la méthode Runge-Kutta 4 (RK4).

### Constantes du mouvement

- **E**: Énergie par unité de masse
- **L**: Moment angulaire par unité de masse
- **M**: Masse du trou noir (fixée à 1 pour simplification)

### Points remarquables

- **rs = 2M**: Horizon des événements - au-delà, rien ne peut s'échapper
- **r = 3M**: Sphère de photons - orbite circulaire instable pour les photons
- **r = 6M**: ISCO - orbite circulaire stable la plus proche pour les particules massives

## Méthode numérique

L'intégration numérique utilise la méthode de Runge-Kutta d'ordre 4 (RK4) pour résoudre le système:

```
du/dφ = v
dv/dφ = M/L² + 3Mu² - u
```

Cette méthode offre un bon compromis entre précision et performance.

## Dépendances

### Pour le fichier HTML autonome
Aucune installation requise! Tout est chargé via CDN:
- React 18
- ReactDOM 18
- Babel Standalone
- Tailwind CSS

### Pour le composant React
```json
{
  "react": "^18.0.0",
  "react-dom": "^18.0.0",
  "lucide-react": "^0.x.x"
}
```

## Structure du projet

```
schwarzschild-geodesics/
├── index.html                   # Version autonome (HTML + React via CDN)
├── SchwarzschildGeodesic.jsx    # Composant React pur
└── README.md                    # Documentation
```

## Comment ça marche

1. **Initialisation**: L'utilisateur définit E, L, et r₀
2. **Calcul**: Le programme calcule la vitesse radiale initiale à partir de l'équation d'énergie
3. **Intégration**: RK4 intègre les équations du mouvement pas à pas
4. **Visualisation**: Les points sont convertis de coordonnées polaires en cartésiennes et dessinés

## Limitations

- Simulation uniquement pour des particules massives (pas de photons)
- Pas de rotation du trou noir (pas de métrique de Kerr)
- Pas de rayonnement gravitationnel
- Précision limitée par la méthode numérique (RK4 avec pas fixe)

## Améliorations possibles

- [ ] Ajouter le support pour la métrique de Kerr (trou noir en rotation)
- [ ] Simuler les trajectoires de photons
- [ ] Ajouter une animation en temps réel
- [ ] Calculer et afficher l'avance du périhélie
- [ ] Ajouter plus de visualisations (diagramme énergie-moment angulaire, etc.)
- [ ] Permettre l'export des trajectoires (CSV, JSON)

## Références

- Misner, C. W., Thorne, K. S., & Wheeler, J. A. (1973). *Gravitation*. W. H. Freeman.
- Chandrasekhar, S. (1983). *The Mathematical Theory of Black Holes*. Oxford University Press.
- [Wikipedia: Schwarzschild metric](https://en.wikipedia.org/wiki/Schwarzschild_metric)
- [Wikipedia: Geodesics in general relativity](https://en.wikipedia.org/wiki/Geodesics_in_general_relativity)

## Licence

MIT License - Libre d'utilisation pour des fins éducatives et de recherche.

## Contribuer

Les contributions sont les bienvenues! N'hésitez pas à ouvrir une issue ou une pull request.

---

Créé avec passion pour l'astrophysique et la relativité générale.
