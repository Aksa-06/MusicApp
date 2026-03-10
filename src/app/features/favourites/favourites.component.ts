import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MusicService } from '../../core/services/music.service';
import { AudioService } from '../../core/services/audio.service';
import { Song } from '../../models/song.model';
import { SongCardComponent } from '../../shared/components/song-card/song-card.component';
import { DurationPipe } from '../../shared/pipes/duration.pipe';
import { HighlightPlayingDirective } from '../../shared/directives/highlight-playing.directive';
import { AddToPlaylistDialogComponent } from '../song-list/add-to-playlist-dialog.component';

@Component({
  selector: 'app-favourites',
  standalone: true,
  imports: [
    CommonModule, RouterModule, MatButtonModule, MatIconModule,
    MatDialogModule, SongCardComponent, DurationPipe, HighlightPlayingDirective
  ],
  template: `
    <div class="fav-container">
      <div class="page-header">
        <div class="header-left">
          <div class="fav-icon-wrap"><mat-icon class="fav-icon">favorite</mat-icon></div>
          <div>
            <h1 class="page-title">Favourites</h1>
            <p class="page-sub">{{ favSongs.length }} loved song{{ favSongs.length !== 1 ? 's' : '' }}</p>
          </div>
        </div>
        <button mat-raised-button color="warn" class="play-all-btn"
          *ngIf="favSongs.length > 0" (click)="playAll()">
          <mat-icon>play_arrow</mat-icon> Play All
        </button>
      </div>

      <!-- Empty state -->
      <div class="empty-state" *ngIf="favSongs.length === 0">
        <div class="broken-heart">💔</div>
        <p class="empty-title">No favourites yet</p>
        <p class="empty-sub">Tap ❤️ on any song to add it here</p>
        <button mat-stroked-button routerLink="/songs">Browse Songs</button>
      </div>

      <!-- Artist summary chips -->
      <div class="artist-chips" *ngIf="favSongs.length > 0">
        <div class="artist-chip" *ngFor="let entry of artistSummary()">
          <span class="chip-emoji">{{ entry.image }}</span>
          <span class="chip-name">{{ entry.name }}</span>
          <span class="chip-count">{{ entry.count }}</span>
        </div>
      </div>

      <!-- Song card grid -->
      <div class="songs-grid" *ngIf="favSongs.length > 0">
        <app-song-card
          *ngFor="let song of favSongs"
          [song]="song"
          [isPlaying]="isTrackPlaying(song.id)"
          [isFavourite]="true"
          (play)="playTrack($event)"
          (toggleFav)="removeFav($event)"
          (addToPlaylist)="onAddToPlaylist($event)"
          [appHighlightPlaying]="isTrackPlaying(song.id)">
        </app-song-card>
      </div>

      <!-- List view -->
      <div class="track-list" *ngIf="favSongs.length > 0">
        <div class="list-header">
          <mat-icon style="font-size:16px;color:#ec4899">favorite</mat-icon>
          <span>ALL FAVOURITES</span>
        </div>
        <div class="list-row" *ngFor="let s of favSongs; let i = index"
          (click)="playTrack(s)"
          [appHighlightPlaying]="isTrackPlaying(s.id)">
          <span class="row-num">{{ i + 1 }}</span>
          <div class="row-cover" [style.background]="'linear-gradient(135deg,' + s.color + ',#0f0f23)'">
            <span>{{ s.cover }}</span>
            <div class="row-eq" *ngIf="isTrackPlaying(s.id)">
              <span></span><span></span><span></span>
            </div>
          </div>
          <div class="row-info">
            <p class="row-title" [class.playing]="isTrackPlaying(s.id)">{{ s.title }}</p>
            <p class="row-artist">{{ s.artist }} · {{ s.album }}</p>
          </div>
          <span class="row-genre">{{ s.genre }}</span>
          <span class="row-dur">{{ s.duration | duration }}</span>
          <button mat-icon-button (click)="removeFav(s.id); $event.stopPropagation()">
            <mat-icon style="color:#ec4899;font-size:18px">favorite</mat-icon>
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./favourites.component.scss']
})
export class FavouritesComponent implements OnInit, OnDestroy {
  favSongs: Song[] = [];
  allSongs: Song[] = [];

  // Flat playback state
  currentSongId: number | null = null;
  isPlayingState = false;

  private destroy$ = new Subject<void>();

  constructor(
    public musicService: MusicService,
    private audioService: AudioService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.musicService.getSongs().pipe(takeUntil(this.destroy$)).subscribe(s => {
      this.allSongs = s;
      this.refreshFavs();
    });

    this.musicService.favourites$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.refreshFavs();
    });

    this.audioService.state$.pipe(takeUntil(this.destroy$)).subscribe(s => {
      this.currentSongId  = s.currentSong?.id ?? null;
      this.isPlayingState = s.isPlaying;
    });
  }

  private refreshFavs(): void {
    this.favSongs = this.allSongs.filter(s => this.musicService.isFavourite(s.id));
  }

  isTrackPlaying(songId: number): boolean {
    return this.currentSongId === songId && this.isPlayingState;
  }

  playAll(): void {
    if (this.favSongs.length) this.audioService.play(this.favSongs[0], this.favSongs);
  }

  playTrack(song: Song): void {
    this.audioService.play(song, this.favSongs);
  }

  removeFav(songId: number): void {
    this.musicService.toggleFavourite(songId);
    this.refreshFavs();
    this.snackBar.open('Removed from favourites', '', { duration: 2000 });
  }

  onAddToPlaylist(song: Song): void {
    const ref = this.dialog.open(AddToPlaylistDialogComponent, {
      width: '420px', panelClass: 'light-dialog', data: { song }
    });
    ref.afterClosed().subscribe(result => {
      if (result) {
        this.musicService.addSongToPlaylist(result.playlistId, song);
        this.snackBar.open('Added to playlist ✓', '', { duration: 2000 });
      }
    });
  }

  artistSummary(): { name: string; image: string; count: number }[] {
    const map = new Map<string, { name: string; image: string; count: number }>();
    this.favSongs.forEach(s => {
      if (!map.has(s.artist)) map.set(s.artist, { name: s.artist, image: s.cover, count: 0 });
      map.get(s.artist)!.count++;
    });
    return Array.from(map.values());
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
