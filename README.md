# Kimberfy

Discover new music with a partner. Sign in with Spotify, see what's playing, and send the song you're listening to straight to someone else's "received" feed.

**Stack:** React (Create React App) · Material UI · Spotify Web API (Authorization Code + PKCE) · Firebase Authentication · Firebase Realtime Database · Firebase Hosting (deployed by GitHub Actions)

Design: [Figma](https://www.figma.com/file/B8s3Sd8mtTm5SGrbonVrSC/Kimberfy?type=design&node-id=0%3A1&mode=design&t=70A4PfJ9howm1jUH-1)

## Run locally

```bash
npm install
npm start          # http://localhost:3000
```

You need a Spotify app at <https://developer.spotify.com/dashboard> with `http://localhost:3000/redirect` as a redirect URI. Its client ID goes in `src/spotify/utils.js`.

The Firebase web config in `src/firebase.js` is the project's public client config. It is not a secret: access is controlled by the database rules below.

## Data model

```
userData/
  <entryId>/                     # one per user, created at first sign-in
    uid, spotifyId, displayName, email, images
    sharing/
      sent/<toEntryId>/<msgId>        { song, timeSent }
      received/<fromEntryId>/<msgId>  { song, timeSent }
```

## Database security rules

`database.rules.json` locks the Realtime Database down to signed-in users:

- **Nothing outside `userData` is readable or writable.**
- **Read** `userData`: any signed-in user. The "send to" picker lists every user.
- **Create** an entry: only with your own `uid`. **Edit or delete** an entry: only its owner.
- **Send a song**: you may *append* a new message to someone's `sharing/received/<yourEntryId>`, and only when `<yourEntryId>` is your own entry. You can't edit or delete messages in other people's feeds.
- Messages must have `song` and a numeric `timeSent`.

The GitHub Actions workflows only deploy **Hosting**. Rules are deployed separately:

```bash
npm install -g firebase-tools
firebase login
firebase use <your-project-id>
firebase deploy --only database       # pushes database.rules.json
```

You can also paste the file into **Firebase console → Realtime Database → Rules → Publish**.

To test the rules locally before deploying (this needs Java):

```bash
firebase emulators:start --only database,auth
```

## Known limitations

- Firebase Auth accounts are created with email + Spotify user ID as the password. A Spotify user ID isn't secret, so a stronger approach is to verify the Spotify token server-side, for example a Cloud Function that mints a Firebase custom token.
- Every signed-in user can read all user entries, including email addresses. Moving public profile fields into a separate node would avoid exposing emails.
