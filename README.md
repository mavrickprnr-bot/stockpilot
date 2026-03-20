# StockPilot — MaisonMonroe

Application de gestion de stock pour restaurants et commerces.  
Conçu et développé par **MaisonMonroe** — Genève, Suisse.

---

## Installation rapide

### 1. Installer les dépendances

```bash
npm install
```

### 2. Lancer en local

```bash
npm run dev
```

L'app s'ouvre sur `http://localhost:5173/stockpilot/`

---

## Déployer sur GitHub Pages

### 1. Créer un repo GitHub

Va sur https://github.com/new et crée un repo nommé `stockpilot` (public).

### 2. Configurer Git

```bash
git init
git add .
git commit -m "StockPilot v1.0 — MaisonMonroe"
git branch -M main
git remote add origin https://github.com/TON-USERNAME/stockpilot.git
git push -u origin main
```

### 3. Déployer

```bash
npm run deploy
```

L'app est live sur : `https://TON-USERNAME.github.io/stockpilot/`

### 4. Activer GitHub Pages (si pas déjà fait)

- Va dans **Settings → Pages** du repo
- Source : **Deploy from a branch**
- Branch : **gh-pages** / **(root)**
- Save

---

## Système de codes mensuels

Le code d'accès change le 1er de chaque mois.

- **Voir les codes** : Réglages → Administration MaisonMonroe → Mot de passe admin
- **Mot de passe admin** : `MaisonMonroe2024!`
- **Pour le client** : communiquer le code 6 chiffres après paiement
- **Si impayé** : ne pas donner le code → accès bloqué automatiquement

---

## Pour chaque nouveau client

Le même lien fonctionne pour tous les clients — chaque navigateur a ses propres données en localStorage. Les données d'un client ne sont jamais visibles par un autre.

---

© MaisonMonroe — Tous droits réservés.
