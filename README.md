# Visualisation des Géodésiques de Schwarzschild

Simulation interactive des trajectoires de particules autour d'un trou noir selon la métrique de Schwarzschild.

## Utilisation
Composant React utilisant l'équation de Binet pour tracer les orbites.

## Dépendances
- React
- lucide-react
- Tailwind CSS

## Explication des orbites par Claude
Le bouton **« Expliquer cette orbite »** envoie un résumé de la dernière trajectoire tracée (E, L, r₀, péri/apoastre, précession, révolutions, issue) à un petit serveur Node, qui interroge Claude et renvoie l'explication en streaming. La clé API reste côté serveur.

```bash
cd server
npm install
export ANTHROPIC_API_KEY=sk-ant-...
npm start   # écoute sur http://localhost:8787
```

Variables facultatives : `PORT` (8787 par défaut) et `ALLOWED_ORIGIN` (origine CORS autorisée, `*` par défaut). Si le serveur tourne ailleurs, adaptez `EXPLAIN_API_URL` en tête de `SchwarzschildGeodesic.jsx`.
