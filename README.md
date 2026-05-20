# Task Dev-Web — Full Stack avec MongoDB

Application de gestion de tâches full-stack :
- **Front-end** : Angular 17 (TypeScript, composants standalone, HttpClient)
- **Back-end**  : Node.js + Express (API REST, 7 endpoints)
- **Base de données** : MongoDB (Mongoose) — `mongodb://localhost:27017/taskdevweb`

---

## 🔧 Prérequis

| Outil         | Version  | Vérifier               |
|---------------|----------|------------------------|
| Node.js       | v18+     | `node -v`              |
| npm           | v9+      | `npm -v`               |
| Angular CLI   | v17+     | `ng version`           |
| MongoDB       | v6+      | `mongod --version`     |

### Installer Angular CLI (si nécessaire)
```bash
npm install -g @angular/cli
```

---

## 🍃 Démarrer MongoDB

### Windows
```bash
# Si MongoDB est installé comme service :
net start MongoDB

# Ou lancer manuellement :
mongod --dbpath "C:\data\db"
```

### macOS
```bash
brew services start mongodb-community
# ou
mongod --config /usr/local/etc/mongod.conf
```

### Linux
```bash
sudo systemctl start mongod
# Vérifier le statut :
sudo systemctl status mongod
```

MongoDB écoute sur : `mongodb://localhost:27017`
La base de données `taskdevweb` est créée automatiquement au premier démarrage.

---

## 🚀 Démarrer l'application

### Terminal 1 — Back-end (Express + MongoDB)

```bash
cd backend
npm install
npm run dev        # avec rechargement automatique (nodemon)
```

Vous devriez voir :
```
✅  MongoDB connecté : localhost
📦  Base de données  : taskdevweb

╔══════════════════════════════════════╗
║        Task Dev-Web  — Backend       ║
╠══════════════════════════════════════╣
║  API     : http://localhost:3000     ║
║  MongoDB : mongodb://localhost:27017 ║
║  DB      : taskdevweb               ║
╚══════════════════════════════════════╝
```

### Terminal 2 — Front-end (Angular)

```bash
cd frontend
npm install
ng serve
```

Ouvrez : **http://localhost:4200**

---

## 📡 API REST — Endpoints

| Méthode | Endpoint                    | Mongoose                        |
|---------|-----------------------------|---------------------------------|
| GET     | `/api/tasks`                | `Task.find(filter)`             |
| GET     | `/api/tasks/:id`            | `Task.findById(id)`             |
| GET     | `/api/tasks/stats/summary`  | `Task.countDocuments()`         |
| POST    | `/api/tasks`                | `new Task(body).save()`         |
| PUT     | `/api/tasks/:id`            | `Task.findByIdAndUpdate(id)`    |
| PATCH   | `/api/tasks/:id/toggle`     | `task.done = !done; save()`     |
| DELETE  | `/api/tasks/:id`            | `Task.findByIdAndDelete(id)`    |
| GET     | `/api/health`               | Statut serveur + MongoDB        |

### Tester l'API (dans VS Code avec REST Client)

Créez un fichier `test.http` dans le dossier `backend/` :

```http
### Health check
GET http://localhost:3000/api/health

### Toutes les tâches
GET http://localhost:3000/api/tasks

### Créer une tâche
POST http://localhost:3000/api/tasks
Content-Type: application/json

{
  "title": "Ma première tâche MongoDB",
  "description": "Sauvegardée dans la base de données",
  "category": "Test",
  "priority": "high",
  "due": "2025-07-01"
}

### Filtrer par priorité
GET http://localhost:3000/api/tasks?priority=high

### Filtrer par statut
GET http://localhost:3000/api/tasks?done=false

### Recherche texte
GET http://localhost:3000/api/tasks?search=angular
```

---

## 🗄 Schéma MongoDB (Collection : tasks)

```javascript
{
  _id:         ObjectId,        // ID MongoDB auto-généré
  title:       String,          // Obligatoire, max 200 car.
  description: String,          // Défaut : ''
  category:    String,          // Défaut : ''
  priority:    'high'|'medium'|'low',  // Défaut : 'medium'
  due:         Date | null,     // Échéance optionnelle
  done:        Boolean,         // Défaut : false
  createdAt:   Date,            // Auto (timestamps)
  updatedAt:   Date             // Auto (timestamps)
}
```

---

## 🛠 VS Code — Extensions recommandées

- **Angular Language Service** — autocomplétion Angular
- **MongoDB for VS Code** — explorer et requêter MongoDB directement dans VS Code
- **REST Client** — tester l'API avec des fichiers .http
- **Thunder Client** — client HTTP graphique intégré
- **ESLint** — linting TypeScript

---

## 🔍 Vérifier les données dans MongoDB

```bash
# Ouvrir MongoDB Shell
mongosh

# Sélectionner la base
use taskdevweb

# Voir toutes les tâches
db.tasks.find().pretty()

# Compter les tâches
db.tasks.countDocuments()

# Filtrer par priorité
db.tasks.find({ priority: "high" })
```

---

## 💡 Pour aller plus loin

- **Variables d'environnement** : créer un fichier `.env` avec `MONGO_URI=mongodb://localhost:27017/taskdevweb`
- **Authentification** : ajouter JWT avec `jsonwebtoken`
- **Déploiement** : MongoDB Atlas (cloud) + Render/Railway pour le backend
- **Tests** : Jest + Supertest pour les routes Express
