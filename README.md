# 🎵 Aura – Music Streaming & Playlist Management App

Built with **Angular 17** (standalone components), **TypeScript**, **Angular Material**, and **RxJS**.

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+ 
- Angular CLI v17: `npm install -g @angular/cli@17`

### Install & Run
```bash
npm install
ng serve
# Open http://localhost:4200
```

### Build for Production
```bash
ng build --configuration production
```

---

## 🏗️ Project Architecture

```
src/app/
├── app.component.ts          ← Root shell (navbar + router-outlet + player)
├── app.routes.ts             ← Lazy-loaded routes
├── app.config.ts             ← ApplicationConfig (HttpClient, Router, Animations)
│
├── core/
│   ├── services/
│   │   ├── music.service.ts  ← HttpClient GET + BehaviorSubject state
│   │   ├── audio.service.ts  ← Playback state, RxJS interval timer
│   │   └── user.service.ts   ← Auth state, theme toggle
│   └── interceptors/
│       └── api.interceptor.ts ← HTTP error handling (MatSnackBar)
│
├── models/
│   ├── song.model.ts         ← Song interface + Genre enum
│   ├── artist.model.ts       ← Artist interface
│   ├── album.model.ts        ← Album interface
│   └── playlist.model.ts     ← Playlist + PlaylistDTO interfaces
│
├── features/
│   ├── navbar/               ← MatToolbar, routerLinkActive, search
│   ├── song-list/            ← *ngFor cards, genre filter chips, dialogs
│   ├── song-player/          ← Bottom player bar, MatSlider controls
│   ├── artist-detail/        ← MatTabs (Tracks / Albums), route params
│   ├── albums/               ← Grid + detail view, HttpClient fetch
│   ├── playlist-manager/     ← CRUD playlists, reactive forms
│   ├── favourites/           ← BehaviorSubject-driven list
│   └── now-playing/          ← Full player view + queue
│
└── shared/
    ├── pipes/
    │   ├── filter-songs.pipe.ts  ← Custom pipe: filter by genre/search
    │   └── duration.pipe.ts      ← Custom pipe: seconds → mm:ss
    ├── directives/
    │   ├── highlight-playing.directive.ts ← Highlights active row
    │   └── spin-cover.directive.ts        ← Spins album art when playing
    └── components/
        └── song-card/            ← Reusable MatCard song tile
```

---

## ✅ Criteria Coverage

| # | Criterion | Implementation |
|---|-----------|----------------|
| 1 | TypeScript interfaces/enums | `models/` – Song, Artist, Album, Playlist, Genre enum |
| 2 | Angular components | 8 feature components + shared SongCard |
| 3 | Data binding & directives | `*ngFor`, `*ngIf`, `[ngClass]`, `[ngStyle]`, `[(ngModel)]` |
| 4 | Angular Router + lazy loading | `loadComponent()` in `app.routes.ts` |
| 5 | Route parameters | `/artists/:id`, `?album=` query param |
| 6 | Services + DI | MusicService, AudioService, UserService (`providedIn: 'root'`) |
| 7 | HttpClient + Observables | `music.service.ts` – `getSongs()`, `getArtists()`, `getAlbums()` |
| 8 | Template-driven forms | Login dialog (`FormsModule` + `ngModel`) |
| 9 | Reactive forms + validation | Playlist create/edit (`FormBuilder`, `Validators`) |
| 10 | Custom pipes | `FilterSongsPipe`, `DurationPipe` |
| 11 | Custom directives | `HighlightPlayingDirective`, `SpinCoverDirective` |
| 12 | Angular Material | MatCard, MatToolbar, MatSlider, MatDialog, MatTabs, MatChips, MatSnackBar |
| 13 | Dark theme | Global SCSS variables + Material overrides |
| 14 | RxJS Observables | BehaviorSubject for playback, playlists, favourites, user state |
| 15 | HTTP Interceptor | `api.interceptor.ts` – error handling with MatSnackBar |
| 16 | MatSnackBar toasts | All CRUD and playback actions |
| 17 | Mock JSON data | `assets/mock-data/songs.json`, `artists.json`, `albums.json`, `playlists.json` |

---

## 🎨 Features
- 🎵 **Song List** – 20 real songs, genre filter chips, search, play/fav/add-to-playlist
- 💿 **Albums** – Grid + detail view with track listing, play/shuffle/like all
- 🎤 **Artists** – Biography, MatTabs (Top Tracks / Albums), top track playback  
- 📋 **Playlists** – Create/edit/delete, mosaic cover, full track table
- ❤️ **Favourites** – Live-updating, artist chips, list + card views
- 🎧 **Now Playing** – Full player with queue, spinning cover, all controls
- 🔐 **Auth** – Reactive form login dialog with email + password validation
