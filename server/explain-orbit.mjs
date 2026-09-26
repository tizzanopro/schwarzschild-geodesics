// Petit serveur qui demande à Claude d'expliquer une orbite de Schwarzschild.
// La clé API reste côté serveur : le composant React n'appelle que ce endpoint.
//
// Démarrage :  cd server && npm install && npm start
// Identifiants : ANTHROPIC_API_KEY (ou un profil `ant auth login`).

import http from 'node:http';
import Anthropic from '@anthropic-ai/sdk';

const PORT = Number(process.env.PORT) || 8787;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';
const MODEL = 'claude-opus-5';

const client = new Anthropic();

const SYSTEM_PROMPT = `Tu es un physicien spécialiste de relativité générale qui commente une simulation interactive de géodésiques de temps (particules massives) dans la métrique de Schwarzschild.

Conventions de la simulation : unités géométriques G = c = 1, masse M = 1, rayon de Schwarzschild rs = 2M. La trajectoire est intégrée par RK4 sur l'équation de Binet d²u/dφ² + u = M/L² + 3Mu² (u = 1/r). E est l'énergie spécifique conservée, L le moment angulaire spécifique. Repères tracés : horizon (r = 2M), sphère des photons (r = 3M), ISCO (r = 6M). L'intégration s'arrête si r < 1,05 rs, si r > 50M, ou quand le nombre de pas est épuisé.

Explique en français, pour un public curieux ayant des bases de physique :
- la nature de l'orbite (liée, circulaire, précessante, hyperbolique, capturée…) et pourquoi, au regard du potentiel effectif et de E, L ;
- ce que montrent les valeurs mesurées (péri/apoastre, précession, révolutions) et le lien avec les repères ISCO / sphère des photons ;
- ce qui diffère d'une orbite newtonienne (terme 3Mu²).
Si une mesure paraît incohérente ou due aux limites numériques (arrêt à r = 50M, nombre de pas), dis-le.

Format : texte brut sans Markdown (pas de #, **, ni listes à puces), 3 à 5 paragraphes courts, nombres au format français (virgule décimale).`;

// Valide et normalise le résumé d'orbite envoyé par le navigateur.
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const OUTCOMES = new Set(['capturee', 'echappee', 'pas_epuises']);

function buildOrbitDescription(body) {
  const E = num(body?.E);
  const L = num(body?.L);
  const r0 = num(body?.r0);
  if (E === null || L === null || r0 === null) return null;

  const outcome = OUTCOMES.has(body.outcome) ? body.outcome : 'inconnue';
  const lines = [
    `Paramètres : E = ${E}, L = ${L} M, r0 = ${r0} M, pas d'intégration demandés = ${num(body.steps) ?? '?'} (dφ = 0,01).`,
    `Points calculés : ${num(body.nPoints) ?? '?'}.`,
    `r minimal atteint : ${num(body.rMin) ?? '?'} M ; r maximal atteint : ${num(body.rMax) ?? '?'} M.`,
    `Angle total parcouru : ${num(body.phiTotal) ?? '?'} rad (${num(body.revolutions) ?? '?'} révolutions).`,
  ];
  const precession = num(body.precessionPerOrbit);
  if (precession !== null) {
    lines.push(`Avance du périastre mesurée : ${precession} rad par orbite (${num(body.periapsisCount)} périastres détectés).`);
  }
  lines.push(`Fin de l'intégration : ${{
    capturee: 'la particule est passée sous 1,05 rs (capture par le trou noir)',
    echappee: 'la particule a dépassé r = 50M (sortie du domaine)',
    pas_epuises: 'nombre de pas épuisé, la particule était encore en mouvement',
    inconnue: 'raison inconnue',
  }[outcome]}.`);
  return lines.join('\n');
}

const send = (res, obj) => res.write(JSON.stringify(obj) + '\n');

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');

  if (req.method === 'OPTIONS') return res.writeHead(204).end();
  if (req.method !== 'POST' || req.url !== '/api/explain-orbit') {
    return res.writeHead(404).end();
  }

  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 10_000) return res.writeHead(413).end();
  }
  let description;
  try {
    description = buildOrbitDescription(JSON.parse(raw));
  } catch {
    description = null;
  }
  if (!description) {
    return res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Paramètres d\'orbite invalides');
  }

  // Réponse en NDJSON : {type:"text"}, {type:"reset"}, {type:"error"}, {type:"done"}.
  res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-cache' });

  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 16000,
    thinking: { type: 'adaptive' },
    // En cas de refus par un classifieur de sécurité, l'API relance la requête
    // sur le modèle de repli recommandé, dans le même appel.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: `Explique cette orbite :\n\n${description}` }],
  });
  req.on('close', () => { if (!res.writableEnded) stream.abort(); });

  try {
    for await (const event of stream) {
      if (event.type === 'content_block_start' && event.content_block.type === 'fallback') {
        // Le modèle initial a décliné en cours de route : le texte partiel est à jeter.
        send(res, { type: 'reset' });
      } else if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        send(res, { type: 'text', text: event.delta.text });
      }
    }
    const message = await stream.finalMessage();
    if (message.stop_reason === 'refusal') {
      send(res, { type: 'reset' });
      send(res, { type: 'error', message: 'Claude a décliné cette demande.' });
    } else if (message.stop_reason === 'max_tokens') {
      send(res, { type: 'error', message: 'Réponse tronquée (limite de longueur atteinte).' });
    }
    send(res, { type: 'done' });
  } catch (err) {
    if (err instanceof Anthropic.APIUserAbortError) return;
    let message = 'Erreur lors de l\'appel à Claude : vérifiez ANTHROPIC_API_KEY et les journaux du serveur.';
    if (err instanceof Anthropic.AuthenticationError) message = 'Clé API Anthropic absente ou invalide côté serveur.';
    else if (err instanceof Anthropic.RateLimitError) message = 'Limite de débit atteinte, réessayez dans un instant.';
    else if (err instanceof Anthropic.APIError) message = `Erreur de l'API Claude (${err.status ?? 'réseau'}).`;
    console.error(err);
    send(res, { type: 'error', message });
  } finally {
    res.end();
  }
});

server.listen(PORT, () => {
  console.log(`Serveur d'explication d'orbites : http://localhost:${PORT}/api/explain-orbit`);
});
