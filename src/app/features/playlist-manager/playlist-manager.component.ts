import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MusicService } from '../../core/services/music.service';
import { AudioService } from '../../core/services/audio.service';
import { Playlist } from '../../models/playlist.model';
import { Song } from '../../models/song.model';
import { DurationPipe } from '../../shared/pipes/duration.pipe';
import { PlaylistFormDialogComponent } from './playlist-form-dialog.component';

@Component({
  selector: 'app-playlist-manager',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterModule,
    MatCardModule, MatButtonModule, MatIconModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatProgressSpinnerModule,
    MatTooltipModule, DurationPipe
  ],
  template: `
    <div class="playlist-container">

      <!-- Grid View -->
      <ng-container *ngIf="!activePl">
        <div class="page-header">
          <div>
            <h1 class="page-title">Playlists</h1>
            <p class="page-sub">{{ playlists.length }} playlists</p>
          </div>
          <button mat-raised-button color="primary" class="new-btn" (click)="openForm(null)">
            <mat-icon>add</mat-icon> New Playlist
          </button>
        </div>

        <div class="empty-state" *ngIf="playlists.length === 0">
          <mat-icon>queue_music</mat-icon>
          <p>No playlists yet. Create your first one!</p>
          <button mat-raised-button color="primary" (click)="openForm(null)">Create Playlist</button>
        </div>

        <div class="playlists-grid" *ngIf="playlists.length > 0">
          <div class="playlist-card" *ngFor="let pl of playlists"
            (click)="activePl = pl"
            [class.playing]="isPlaylistPlaying(pl)"
            [style.--pl-color]="pl.color">

            <div class="mosaic-cover">
              <ng-container *ngIf="pl.songs.length > 0; else emptyMosaic">
                <div class="mosaic-cell" *ngFor="let s of pl.songs.slice(0,4)"
                  [style.background]="'linear-gradient(135deg,' + s.color + ',#0f0f23)'">
                  {{ s.cover }}
                </div>
              </ng-container>
              <ng-template #emptyMosaic>
                <div class="mosaic-empty">🎵</div>
              </ng-template>
              <div class="playing-badge" *ngIf="isPlaylistPlaying(pl)">
                <span></span><span></span><span></span>
                PLAYING
              </div>
            </div>

            <div class="pl-body">
              <p class="pl-name">{{ pl.name }}</p>
              <p class="pl-meta">{{ pl.songs.length }} songs · {{ totalDur(pl) | duration }}</p>
              <div class="pl-actions" (click)="$event.stopPropagation()">
                <button mat-raised-button class="play-btn"
                  [style.background]="isPlaylistPlaying(pl) ? pl.color : ''"
                  (click)="playPlaylist(pl)">
                  <mat-icon>{{ isPlaylistPlaying(pl) ? 'pause' : 'play_arrow' }}</mat-icon>
                  {{ isPlaylistPlaying(pl) ? 'Playing' : 'Play' }}
                </button>
                <button mat-icon-button (click)="openForm(pl)" matTooltip="Edit">
                  <mat-icon>edit</mat-icon>
                </button>
                <button mat-icon-button class="del-btn" (click)="deletePlaylist(pl)" matTooltip="Delete">
                  <mat-icon>delete</mat-icon>
                </button>
              </div>
            </div>
          </div>
        </div>
      </ng-container>

      <!-- Detail View -->
      <ng-container *ngIf="activePl">
        <button mat-button class="back-btn" (click)="activePl = null">
          <mat-icon>arrow_back</mat-icon> Back to Playlists
        </button>

        <div class="detail-hero">
          <div class="detail-mosaic" [style.--pl-color]="activePl.color">
            <ng-container *ngIf="activePl.songs.length > 0">
              <div class="mosaic-cell" *ngFor="let s of activePl.songs.slice(0,4)"
                [style.background]="'linear-gradient(135deg,' + s.color + ',#0f0f23)'">
                {{ s.cover }}
              </div>
            </ng-container>
          </div>
          <div class="detail-info">
            <p class="hero-label">Playlist</p>
            <h1>{{ activePl.name }}</h1>
            <p class="detail-meta">{{ activePl.songs.length }} songs · {{ totalDur(activePl) | duration }}</p>
            <div class="detail-actions">
              <button mat-fab color="primary" class="play-fab" (click)="playPlaylist(activePl)">
                <mat-icon>{{ isPlaylistPlaying(activePl) ? 'pause' : 'play_arrow' }}</mat-icon>
              </button>
              <button mat-mini-fab class="shuffle-fab" (click)="shufflePlaylist(activePl)">
                <mat-icon>shuffle</mat-icon>
              </button>
              <button mat-stroked-button (click)="openForm(activePl)">
                <mat-icon>edit</mat-icon> Edit
              </button>
            </div>
          </div>
        </div>

        <!-- Track table -->
        <div class="track-table" *ngIf="activePl.songs.length > 0">
          <div class="th-row">
            <span>#</span><span>Title</span><span>Album</span><span>⏱</span><span></span>
          </div>
          <div class="tr-row" *ngFor="let s of activePl.songs; let i = index"
            (click)="playTrack(s)"
            [class.active-row]="isTrackPlaying(s.id)">
            <span class="num">
              <mat-icon *ngIf="isTrackPlaying(s.id)" class="eq-icon">graphic_eq</mat-icon>
              <span *ngIf="!isTrackPlaying(s.id)">{{ i + 1 }}</span>
            </span>
            <div class="track-main">
              <span class="t-emoji">{{ s.cover }}</span>
              <div>
                <p class="t-title" [class.playing-title]="isTrackPlaying(s.id)">{{ s.title }}</p>
                <p class="t-artist">{{ s.artist }}</p>
              </div>
            </div>
            <span class="t-album">{{ s.album }}</span>
            <span class="t-dur">{{ s.duration | duration }}</span>
            <button mat-icon-button class="rm-btn"
              (click)="removeFromPlaylist(s, $event)">
              <mat-icon>close</mat-icon>
            </button>
          </div>
        </div>

        <div class="empty-state" *ngIf="activePl.songs.length === 0">
          <mat-icon>music_off</mat-icon>
          <p>No songs in this playlist. Browse songs and tap + to add them.</p>
          <button mat-raised-button color="primary" routerLink="/songs">Browse Songs</button>
        </div>
      </ng-container>
    </div>
  `,
  styleUrls: ['./playlist-manager.component.scss']
})
export class PlaylistManagerComponent implements OnInit, OnDestroy {
  playlists: Playlist[] = [];
  activePl: Playlist | null = null;

  // Flat playback state
  currentSongId: number | null = null;
  isPlayingState = false;

  private destroy$ = new Subject<void>();

  constructor(
    private musicService: MusicService,
    private audioService: AudioService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.musicService.playlists$.pipe(takeUntil(this.destroy$)).subscribe(pl => {
      this.playlists = pl;
      if (this.activePl) {
        this.activePl = pl.find(p => p.id === this.activePl!.id) ?? null;
      }
    });

    this.audioService.state$.pipe(takeUntil(this.destroy$)).subscribe(s => {
      this.currentSongId  = s.currentSong?.id ?? null;
      this.isPlayingState = s.isPlaying;
    });
  }

  totalDur(pl: Playlist): number {
    return pl.songs.reduce((a, s) => a + s.duration, 0);
  }

  isTrackPlaying(songId: number): boolean {
    return this.currentSongId === songId && this.isPlayingState;
  }

  isPlaylistPlaying(pl: Playlist): boolean {
    return this.isPlayingState && pl.songs.some(s => s.id === this.currentSongId);
  }

  playPlaylist(pl: Playlist): void {
    if (!pl.songs.length) {
      this.snackBar.open('No songs in this playlist', '', { duration: 2000 });
      return;
    }
    if (this.isPlaylistPlaying(pl)) {
      this.audioService.togglePlay();
    } else {
      this.audioService.play(pl.songs[0], pl.songs);
      this.snackBar.open(`Playing "${pl.name}" 🎵`, '', { duration: 2000 });
    }
  }

  shufflePlaylist(pl: Playlist): void {
    if (!pl.songs.length) return;
    this.audioService.toggleShuffle();
    const rand = pl.songs[Math.floor(Math.random() * pl.songs.length)];
    this.audioService.play(rand, pl.songs);
  }

  playTrack(song: Song): void {
    const queue = this.activePl?.songs ?? [song];
    this.audioService.play(song, queue);
  }

  removeFromPlaylist(song: Song, e: Event): void {
    e.stopPropagation();
    if (!this.activePl) return;
    this.musicService.removeSongFromPlaylist(this.activePl.id, song.id);
    this.snackBar.open(`Removed "${song.title}"`, '', { duration: 2000 });
  }

  openForm(pl: Playlist | null): void {
    const ref = this.dialog.open(PlaylistFormDialogComponent, {
      width: '440px', panelClass: 'light-dialog', data: { playlist: pl }
    });
    ref.afterClosed().subscribe(result => {
      if (!result) return;
      if (pl) {
        this.musicService.updatePlaylist({ ...pl, name: result.name, color: result.color });
        this.snackBar.open('Playlist updated ✓', '', { duration: 2000 });
      } else {
        this.musicService.createPlaylist(result.name, result.color);
        this.snackBar.open('Playlist created 🎵', '', { duration: 2000 });
      }
    });
  }

  deletePlaylist(pl: Playlist): void {
    this.musicService.deletePlaylist(pl.id);
    if (this.activePl?.id === pl.id) this.activePl = null;
    this.snackBar.open('Playlist deleted', '', { duration: 2000 });
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
