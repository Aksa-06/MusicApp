import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'songs', pathMatch: 'full' },
  {
    path: 'songs',
    loadComponent: () => import('./features/song-list/song-list.component').then(m => m.SongListComponent),
    title: 'Songs – Aura'
  },
  {
    path: 'albums',
    loadComponent: () => import('./features/albums/albums.component').then(m => m.AlbumsComponent),
    title: 'Albums – Aura'
  },
  {
    path: 'artists',
    loadComponent: () => import('./features/artist-detail/artist-detail.component').then(m => m.ArtistDetailComponent),
    title: 'Artists – Aura'
  },
  {
    path: 'artists/:id',
    loadComponent: () => import('./features/artist-detail/artist-detail.component').then(m => m.ArtistDetailComponent),
    title: 'Artist – Aura'
  },
  {
    path: 'playlists',
    loadComponent: () => import('./features/playlist-manager/playlist-manager.component').then(m => m.PlaylistManagerComponent),
    title: 'Playlists – Aura'
  },
  {
    path: 'favourites',
    loadComponent: () => import('./features/favourites/favourites.component').then(m => m.FavouritesComponent),
    title: 'Favourites – Aura'
  },
  {
    path: 'now-playing',
    loadComponent: () => import('./features/now-playing/now-playing.component').then(m => m.NowPlayingComponent),
    title: 'Now Playing – Aura'
  },
  { path: '**', redirectTo: 'songs' }
];
