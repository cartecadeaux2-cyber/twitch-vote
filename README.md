# Twitch Extension Vote - Guide Debutant

Ce projet contient:

- ` /admin` : ecran streamer (mobile simple)
- ` /panel` : ecran viewers (attente, vote, combat, resultat)
- ` /leaderboard` : classement
- `twitch-extension/panel.html` : fichier Twitch pour afficher le panel dans une iframe

Le projet fonctionne avec **Supabase** (pas de Firebase, pas de backend serveur complexe).

---

## 1) Installation locale (sur ton PC)

1. Ouvre un terminal dans le dossier `twitch-vote`
2. Installe les dependances:

```bash
npm install
```

3. Copie `.env.example` vers `.env`
4. Ouvre `.env` et remplace:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

5. Lance le projet:

```bash
npm run dev
```

6. Ouvre:
   - `http://localhost:5173/admin`
   - `http://localhost:5173/panel`

---

## 2) Creer Supabase (clic par clic)

1. Va sur [https://supabase.com](https://supabase.com)
2. Clique `Start your project`
3. Cree un compte (GitHub ou email)
4. Clique `New project`
5. Remplis:
   - Nom projet (ex: `twitch-vote`)
   - Mot de passe DB (garde-le)
   - Region proche de toi
6. Clique `Create new project`
7. Quand le projet est pret:
   - menu gauche `SQL Editor`
   - clique `New query`
   - colle le contenu du fichier `supabase-schema.sql`
   - clique `Run`

8. Ensuite va dans `Project Settings` > `API`
   - copie `Project URL` -> `VITE_SUPABASE_URL`
   - copie `anon public` -> `VITE_SUPABASE_ANON_KEY`

### RLS (simple mode demo)

Pour debuter vite, dans `Table Editor`:

- table `sessions` -> `RLS` -> disable
- table `votes` -> `RLS` -> disable
- table `leaderboard` -> `RLS` -> disable

> Important: c est simple pour demo. Plus tard, tu pourras securiser avec RLS policies.

---

## 3) Comment la synchro marche (admin <-> panel)

Les donnees sont dans Supabase:

- table `sessions` = etat global (`waiting`, `vote`, `combat`, `result`)
- table `votes` = les votes viewers
- table `leaderboard` = score cumule par personnage

Quand l admin clique:

- `LANCER LE VOTE` -> met `sessions.state = vote` + vide les anciens votes
- viewers votent -> ecriture dans `votes`
- admin voit les % (rafraichis toutes les 2 secondes)
- admin clique `STOPPER LE VOTE` -> `sessions.state = combat`
- admin clique `CONFIRMER ...` -> `sessions.state = result` + incremente leaderboard

---

## 4) Deployer sur Netlify (sans PC allume)

1. Mets ce projet sur GitHub
2. Va sur [https://app.netlify.com](https://app.netlify.com)
3. Clique `Add new site` > `Import an existing project`
4. Choisis `GitHub` puis ton repo
5. Build settings (normalement auto):
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Dans `Environment variables`, ajoute:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
7. Clique `Deploy site`
8. Tu obtiens une URL publique, ex:
   - `https://twitch-vote-abc.netlify.app/panel`

---

## 5) Creer l extension Twitch (simple iframe)

1. Va sur [https://dev.twitch.tv/console/extensions](https://dev.twitch.tv/console/extensions)
2. Clique `Create Extension`
3. Nom: ex `Dragon Ball Vote Panel`
4. Type: Panel Extension

### Configurer le panel extension

1. Dans les assets de ton extension, uploade `twitch-extension/panel.html`
2. Ouvre `twitch-extension/panel.html`
3. Remplace:

```html
<iframe src="https://VOTRE-APP.netlify.app/panel"></iframe>
```

par ton URL Netlify exacte.

4. Re-uploade le fichier dans Twitch.

### Tester en local (vite fait)

Tu peux aussi pointer d abord vers ton localhost pour test:

```html
<iframe src="http://localhost:5173/panel"></iframe>
```

Puis remettre l URL Netlify avant validation.

### Installer sur ta chaine

1. Va sur ton Twitch Creator Dashboard
2. Extensions > My Extensions
3. Trouve ton extension
4. Clique `Install`
5. Active en tant que `Panel`
6. Ouvre ta chaine et verifie le panel

---

## URLs utiles du projet

- Admin: `/admin`
- Viewer panel: `/panel`
- Leaderboard: `/leaderboard`
