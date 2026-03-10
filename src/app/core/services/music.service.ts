import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, forkJoin, map } from 'rxjs';
import { Song } from '../../models/song.model';
import { Artist } from '../../models/artist.model';
import { Album } from '../../models/album.model';
import { Playlist, PlaylistDTO } from '../../models/playlist.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class MusicService {

  private readonly base = environment.apiUrl;

  // BehaviorSubjects act as in-memory state (replaces JSON Server writes)
  private playlistsSubject = new BehaviorSubject<Playlist[]>([]);
  playlists$ = this.playlistsSubject.asObservable();

  private favouritesSubject = new BehaviorSubject<Set<number>>(new Set([1, 3]));
  favourites$ = this.favouritesSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadPlaylists();
  }

  // ── HTTP GET calls (simulating HttpClient + JSON Server) ──────────────────

  getSongs(): Observable<Song[]> {
    return this.http.get<Song[]>(`${this.base}/songs.json`);
  }

  getArtists(): Observable<Artist[]> {
    return this.http.get<Artist[]>(`${this.base}/artists.json`);
  }

  getAlbums(): Observable<Album[]> {
    return this.http.get<Album[]>(`${this.base}/albums.json`);
  }

  getArtistById(id: number): Observable<Artist | undefined> {
    return this.getArtists().pipe(
      map(artists => artists.find(a => a.id === id))
    );
  }

  getAlbumsByArtist(artistId: number): Observable<Album[]> {
    return this.getAlbums().pipe(
      map(albums => albums.filter(a => a.artistId === artistId))
    );
  }

  getSongsByAlbum(albumTitle: string): Observable<Song[]> {
    return this.getSongs().pipe(
      map(songs => songs.filter(s => s.album === albumTitle))
    );
  }

  getSongsByArtist(artistId: number): Observable<Song[]> {
    return this.getSongs().pipe(
      map(songs => songs.filter(s => s.artistId === artistId))
    );
  }

  // ── Playlists (BehaviorSubject state) ─────────────────────────────────────

  private loadPlaylists(): void {
    forkJoin({
      dtos: this.http.get<PlaylistDTO[]>(`${this.base}/playlists.json`),
      songs: this.getSongs()
    }).subscribe(({ dtos, songs }) => {
      const playlists: Playlist[] = dtos.map(dto => ({
        id: dto.id,
        name: dto.name,
        color: dto.color,
        songs: dto.songIds.map(id => songs.find(s => s.id === id)!).filter(Boolean)
      }));
      this.playlistsSubject.next(playlists);
    });
  }

  createPlaylist(name: string, color: string): void {
    const id = 'pl' + Date.now();
    const newPlaylist: Playlist = { id, name, songs: [], color };
    this.playlistsSubject.next([...this.playlistsSubject.value, newPlaylist]);
  }

  updatePlaylist(updated: Playlist): void {
    const list = this.playlistsSubject.value.map(p => p.id === updated.id ? updated : p);
    this.playlistsSubject.next(list);
  }

  deletePlaylist(id: string): void {
    this.playlistsSubject.next(this.playlistsSubject.value.filter(p => p.id !== id));
  }

  addSongToPlaylist(playlistId: string, song: Song): void {
    const list = this.playlistsSubject.value.map(p => {
      if (p.id !== playlistId) return p;
      if (p.songs.some(s => s.id === song.id)) return p;
      return { ...p, songs: [...p.songs, song] };
    });
    this.playlistsSubject.next(list);
  }

  removeSongFromPlaylist(playlistId: string, songId: number): void {
    const list = this.playlistsSubject.value.map(p =>
      p.id === playlistId ? { ...p, songs: p.songs.filter(s => s.id !== songId) } : p
    );
    this.playlistsSubject.next(list);
  }

  // ── Favourites ────────────────────────────────────────────────────────────

  toggleFavourite(songId: number): void {
    const favs = new Set(this.favouritesSubject.value);
    favs.has(songId) ? favs.delete(songId) : favs.add(songId);
    this.favouritesSubject.next(favs);
  }

  isFavourite(songId: number): boolean {
    return this.favouritesSubject.value.has(songId);
  }

  getFavouriteSongs(): Observable<Song[]> {
    return this.getSongs().pipe(
      map(songs => songs.filter(s => this.favouritesSubject.value.has(s.id)))
    );
  }
}
