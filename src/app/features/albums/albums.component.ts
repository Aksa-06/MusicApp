import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MusicService } from '../../core/services/music.service';
import { AudioService } from '../../core/services/audio.service';
import { Album } from '../../models/album.model';
import { Song } from '../../models/song.model';
import { DurationPipe } from '../../shared/pipes/duration.pipe';

@Component({
  selector: 'app-albums',
  standalone: true,
  imports: [
    CommonModule, RouterModule, MatCardModule, MatButtonModule,
    MatIconModule, MatProgressSpinnerModule, MatTooltipModule, DurationPipe
  ],
  template: `
    <div class="albums-container">

      <!-- Loading -->
      <div class="spinner-center" *ngIf="loading">
        <mat-spinner diameter="40"></mat-spinner>
        <p>Fetching albums…</p>
      </div>

      <!-- Album Grid View -->
      <ng-container *ngIf="!loading && !activeAlbum">
        <div class="page-header">
          <h1 class="page-title">Albums</h1>
          <p class="page-sub">{{ albums.length }} albums</p>
        </div>
        <div class="albums-grid">
          <div class="album-card" *ngFor="let album of albums"
            (click)="openAlbum(album)"
            [class.now-playing]="isAlbumPlaying(album)">
            <div class="album-cover" [style.background]="getCoverBg(album)">
              <span class="cover-emoji">{{ album.cover }}</span>
              <div class="now-playing-badge" *ngIf="isAlbumPlaying(album)">
                <span></span><span></span><span></span>
              </div>
              <div class="hover-play" (click)="quickPlay(album, $event)">
                <button mat-fab color="primary" class="quick-play-btn">
                  <mat-icon>{{ isAlbumPlaying(album) ? 'pause' : 'play_arrow' }}</mat-icon>
                </button>
              </div>
            </div>
            <div class="album-meta">
              <p class="al-title">{{ album.title }}</p>
              <p class="al-artist">{{ album.artist }}</p>
              <div class="al-details">
                <span>{{ getAlbumSongs(album).length }} tracks</span>
                <span>{{ album.year }}</span>
              </div>
            </div>
          </div>
        </div>
      </ng-container>

      <!-- Album Detail View -->
      <ng-container *ngIf="!loading && activeAlbum">
        <button mat-button class="back-btn" (click)="activeAlbum = null">
          <mat-icon>arrow_back</mat-icon> Back to Albums
        </button>

        <div class="album-hero">
          <div class="hero-cover"
            [style.background]="getCoverBg(activeAlbum)"
            [class.spinning]="isAlbumPlaying(activeAlbum)">
            <span>{{ activeAlbum.cover }}</span>
          </div>
          <div class="hero-info">
            <p class="hero-label">Album</p>
            <h1>{{ activeAlbum.title }}</h1>
            <p class="hero-artist">{{ activeAlbum.artist }}</p>
            <p class="hero-meta">
              {{ activeAlbum.year }} · {{ getAlbumSongs(activeAlbum).length }} songs · {{ totalDuration | duration }}
            </p>
            <div class="hero-actions">
              <button mat-fab color="primary" class="play-hero-btn" (click)="playAlbum(activeAlbum)">
                <mat-icon>{{ isAlbumPlaying(activeAlbum) ? 'pause' : 'play_arrow' }}</mat-icon>
              </button>
              <button mat-mini-fab class="shuffle-btn" (click)="shuffleAlbum(activeAlbum)" matTooltip="Shuffle">
                <mat-icon>shuffle</mat-icon>
              </button>
              <button mat-stroked-button class="like-btn" (click)="likeAll()">
                <mat-icon>favorite_border</mat-icon> Like All
              </button>
            </div>
          </div>
        </div>

        <!-- Track table -->
        <div class="track-table">
          <div class="track-header">
            <span class="col-num">#</span>
            <span class="col-title">Title</span>
            <span class="col-album">Album</span>
            <span class="col-dur"><mat-icon style="font-size:16px">schedule</mat-icon></span>
          </div>
          <div class="track-row" *ngFor="let s of getAlbumSongs(activeAlbum); let i = index"
            (click)="playTrack(s)"
            [class.playing-row]="isTrackPlaying(s.id)">
            <span class="col-num">
              <mat-icon *ngIf="isTrackPlaying(s.id)" style="font-size:16px;color:#8b5cf6">graphic_eq</mat-icon>
              <span *ngIf="!isTrackPlaying(s.id)">{{ i + 1 }}</span>
            </span>
            <div class="col-title-wrap">
              <span class="track-emoji">{{ s.cover }}</span>
              <div>
                <p class="t-title" [class.active-title]="isTrackPlaying(s.id)">{{ s.title }}</p>
                <p class="t-artist">{{ s.artist }}</p>
              </div>
            </div>
            <span class="col-album">{{ s.album }}</span>
            <span class="col-dur">{{ s.duration | duration }}</span>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styleUrls: ['./albums.component.scss']
})
export class AlbumsComponent implements OnInit, OnDestroy {
  albums: Album[] = [];
  allSongs: Song[] = [];
  activeAlbum: Album | null = null;
  loading = false;

  // Flat playback state
  currentSongId: number | null = null;
  isPlayingState = false;

  private destroy$ = new Subject<void>();

  constructor(
    private musicService: MusicService,
    private audioService: AudioService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.loading = true;
    combineLatest([
      this.musicService.getAlbums(),
      this.musicService.getSongs()
    ]).pipe(takeUntil(this.destroy$)).subscribe(([albums, songs]) => {
      this.albums   = albums;
      this.allSongs = songs;
      this.loading  = false;
    });

    this.audioService.state$.pipe(takeUntil(this.destroy$)).subscribe(s => {
      this.currentSongId  = s.currentSong?.id ?? null;
      this.isPlayingState = s.isPlaying;
    });

    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(p => {
      if (p['album'] && this.albums.length) {
        this.activeAlbum = this.albums.find(a => a.title === p['album']) ?? null;
      }
    });
  }

  getAlbumSongs(album: Album): Song[] {
    return this.allSongs.filter(s => s.album === album.title);
  }

  get totalDuration(): number {
    return this.activeAlbum
      ? this.getAlbumSongs(this.activeAlbum).reduce((a, s) => a + s.duration, 0)
      : 0;
  }

  getCoverBg(album: Album): string {
    const song = this.allSongs.find(s => s.album === album.title);
    return `linear-gradient(145deg, ${song?.color ?? '#1a1a2e'} 0%, #0d0f1e 100%)`;
  }

  isTrackPlaying(songId: number): boolean {
    return this.currentSongId === songId && this.isPlayingState;
  }

  isAlbumPlaying(album: Album): boolean {
    return this.isPlayingState &&
      this.getAlbumSongs(album).some(s => s.id === this.currentSongId);
  }

  openAlbum(album: Album): void { this.activeAlbum = album; }

  quickPlay(album: Album, e: Event): void {
    e.stopPropagation();
    const songs = this.getAlbumSongs(album);
    if (songs.length) this.audioService.play(songs[0], songs);
  }

  playAlbum(album: Album): void {
    const songs = this.getAlbumSongs(album);
    if (!songs.length) return;
    if (this.isAlbumPlaying(album)) { this.audioService.togglePlay(); }
    else { this.audioService.play(songs[0], songs); }
  }

  shuffleAlbum(album: Album): void {
    const songs = this.getAlbumSongs(album);
    if (!songs.length) return;
    this.audioService.toggleShuffle();
    const rand = songs[Math.floor(Math.random() * songs.length)];
    this.audioService.play(rand, songs);
  }

  likeAll(): void {
    if (!this.activeAlbum) return;
    this.getAlbumSongs(this.activeAlbum).forEach(s => {
      if (!this.musicService.isFavourite(s.id)) this.musicService.toggleFavourite(s.id);
    });
  }

  playTrack(song: Song): void {
    const songs = this.activeAlbum ? this.getAlbumSongs(this.activeAlbum) : [song];
    this.audioService.play(song, songs);
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
