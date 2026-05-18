# TP3 — Application de gestion de films avec Docker Compose

Application web complète permettant de gérer une collection de films. Elle repose sur une architecture multi-conteneurs orchestrée avec Docker Compose.

---

## Description

L'application permet d'afficher la liste des films enregistrés et d'en ajouter de nouveaux via un formulaire. Les données sont persistées dans une base de données MongoDB. Le tout est servi à travers un reverse proxy nginx.

---

## Architecture

```
Navigateur
    ↓
nginx (port 80)
    ├── /          → client React (Vite)
    └── /api/...   → API Node.js (Express)
                         ↓
                      MongoDB
```

| Service    | Rôle                                      | Technologie         |
|------------|-------------------------------------------|---------------------|
| `client`   | Interface utilisateur                     | React 18 + Vite 5   |
| `api`      | Serveur REST                              | Node.js + Express   |
| `database` | Persistance des données                   | MongoDB 6           |
| `nginx`    | Reverse proxy / serveur de fichiers statiques | nginx alpine    |

---

## Prérequis

- [Docker](https://www.docker.com/) et Docker Compose v2

---

## Variables d'environnement

Copier `.env.example` en `.env` avant de lancer le projet :

```bash
cp .env.example .env
```

| Variable    | Description                          | Valeur par défaut                      |
|-------------|--------------------------------------|----------------------------------------|
| `MONGO_URL` | URL de connexion à MongoDB           | `mongodb://database:27017/tp3`         |
| `PORT`      | Port d'écoute de l'API               | `5000`                                 |
| `NODE_ENV`  | Environnement d'exécution            | `development`                          |

---

## Lancement en développement

```bash
cp .env.example .env
docker compose up --build
```

L'application est accessible sur **http://localhost**.

Le live reload est actif : toute modification dans `client/src/` ou `api/` est prise en compte sans redémarrer les conteneurs.

Pour arrêter sans perdre les données :

```bash
docker compose down
```

---

## Lancement en production

```bash
cp .env.example .env
docker compose -f docker-compose.prod.yml up --build
```

En production :

- Le client React est **compilé** (`npm run build`) lors du build de l'image.
- Les fichiers statiques sont servis directement par nginx (aucun Vite dev server).
- L'API tourne avec `node server.js` (sans nodemon).
- Il n'y a pas de bind mount sur le code source.

---

## Routes de l'API

| Méthode | Route         | Description                           |
|---------|---------------|---------------------------------------|
| `GET`   | `/api/health` | Vérifie que l'API est opérationnelle  |
| `GET`   | `/api/items`  | Retourne la liste des films           |
| `POST`  | `/api/items`  | Crée un nouveau film                  |

### Exemple — vérifier l'état de l'API

```bash
curl http://localhost/api/health
```

```json
{ "status": "ok", "message": "API fonctionnelle" }
```

### Exemple — ajouter un film

```bash
curl -X POST http://localhost/api/items \
  -H "Content-Type: application/json" \
  -d '{"title": "Inception", "director": "Christopher Nolan", "year": 2010}'
```

---

## Structure du projet

```
tp3-docker-compose/
├── client/
│   ├── Dockerfile            # Image de développement (Vite dev server)
│   ├── Dockerfile.prod       # Build multi-étape : React → nginx
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── components/
│       │   ├── AddMovieForm.jsx
│       │   └── MovieList.jsx
│       └── ...
├── api/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js
│   ├── routes/
│   │   └── movies.js
│   └── models/
│       └── Movie.js
├── nginx/
│   ├── nginx.conf            # Configuration développement
│   └── nginx.prod.conf       # Configuration production
├── docker-compose.yml        # Environnement de développement
├── docker-compose.prod.yml   # Environnement de production
├── .env.example
├── .gitignore
└── README.md
```

---

## Problèmes rencontrés

### HMR (Hot Module Replacement) de Vite à travers nginx

En développement, le live reload de Vite repose sur une connexion WebSocket entre le navigateur et le serveur Vite. Lorsque nginx sert de reverse proxy devant le client, il bloque par défaut les connexions WebSocket, ce qui empêche le rechargement automatique.

**Solution :** ajouter les en-têtes `Upgrade` et `Connection` dans la configuration nginx, et forcer `proxy_http_version 1.1` pour permettre le protocole WebSocket :

```nginx
proxy_http_version 1.1;
proxy_set_header   Upgrade     $http_upgrade;
proxy_set_header   Connection  "upgrade";
```

De plus, Vite doit être configuré pour écouter sur `0.0.0.0` (toutes les interfaces réseau) plutôt que `localhost` afin d'être joignable depuis l'intérieur du réseau Docker. L'option `watch.usePolling: true` est également nécessaire pour détecter les modifications de fichiers depuis un bind mount sur certains systèmes hôtes.
