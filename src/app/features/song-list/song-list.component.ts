import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MusicService } from '../../core/services/music.service';
import { AudioService } from '../../core/services/audio.service';
import { UserService } from '../../core/services/user.service';
import { Song, GENRES } from '../../models/song.model';
import { SongCardComponent } from '../../shared/components/song-card/song-card.component';
import { FilterSongsPipe } from '../../shared/pipes/filter-songs.pipe';
import { HighlightPlayingDirective } from '../../shared/directives/highlight-playing.directive';
import { LoginDialogComponent } from './login-dialog.component';
import { AddToPlaylistDialogComponent } from './add-to-playlist-dialog.component';

@Component({
  selector: 'app-song-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatChipsModule,
    MatDialogModule, MatFormFieldModule, MatInputModule,
    MatProgressSpinnerModule,
    SongCardComponent, FilterSongsPipe, HighlightPlayingDirective
  ],
  template: `
    <div class="song-list-container">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Discover Music</h1>
          <p class="page-sub">{{ (songs | filterSongs:selectedGenre:searchTerm).length }} tracks available</p>
        </div>
        <!-- Genre filter chips -->
        <div class="genre-chips">
          <mat-chip-listbox [(ngModel)]="selectedGenre">
            <mat-chip-option *ngFor="let g of genres" [value]="g">{{ g }}</mat-chip-option>
          </mat-chip-listbox>
        </div>
      </div>

      <!-- Loading spinner -->
      <div class="spinner-wrap" *ngIf="loading">
        <mat-spinner diameter="40"></mat-spinner>
        <p>Fetching songs from server…</p>
      </div>

      <!-- Song Cards grid -->
      <div class="songs-grid" *ngIf="!loading">
        <app-song-card
          *ngFor="let song of songs | filterSongs:selectedGenre:searchTerm"
          [song]="song"
          [isPlaying]="isTrackPlaying(song.id)"
          [isFavourite]="musicService.isFavourite(song.id)"
          (play)="onPlay($event)"
          (toggleFav)="onToggleFav($event)"
          (addToPlaylist)="onAddToPlaylist($event)"
          [appHighlightPlaying]="isTrackPlaying(song.id)">
        </app-song-card>
      </div>

      <!-- Login prompt -->
      <div *ngIf="showLoginPrompt && !loading" class="login-prompt">
        <button mat-raised-button color="primary" (click)="openLoginDialog()">
          <mat-icon>login</mat-icon> Sign in to save your favourites
        </button>
      </div>
    </div>
  `,
  styleUrls: ['./song-list.component.scss']
})
export class SongListComponent implements OnInit, OnDestroy {
  songs: Song[] = [];
  genres = GENRES;
  selectedGenre = 'All';
  searchTerm = '';
  loading = false;
  showLoginPrompt = false;

  // Flat playback properties — no optional chaining in template
  currentSongId: number | null = null;
  isPlayingState = false;

  private destroy$ = new Subject<void>();

  constructor(
    public musicService: MusicService,
    private audioService: AudioService,
    private userService: UserService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.loading = true;
    this.musicService.getSongs().pipe(takeUntil(this.destroy$)).subscribe({
      next: songs => { this.songs = songs; this.loading = false; },
      error: ()    => { this.loading = false; }
    });

    this.audioService.state$.pipe(takeUntil(this.destroy$)).subscribe(s => {
      this.currentSongId  = s.currentSong?.id ?? null;
      this.isPlayingState = s.isPlaying;
    });

    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
      if (params['q'])           this.searchTerm = params['q'];
      if (params['login'] === 'true') this.openLoginDialog();
    });

    this.userService.user$.pipe(takeUntil(this.destroy$))
      .subscribe(u => this.showLoginPrompt = !u.loggedIn);
  }

  isTrackPlaying(songId: number): boolean {
    return this.currentSongId === songId && this.isPlayingState;
  }

  onPlay(song: Song): void {
    const queue = this.selectedGenre === 'All'
      ? this.songs
      : this.songs.filter(s => s.genre === this.selectedGenre);
    this.audioService.play(song, queue);
  }

  onToggleFav(songId: number): void {
    this.musicService.toggleFavourite(songId);
    const isFav = this.musicService.isFavourite(songId);
    this.snackBar.open(isFav ? 'Added to favourites ❤️' : 'Removed from favourites', '', { duration: 2000 });
  }

  onAddToPlaylist(song: Song): void {
    const dialogRef = this.dialog.open(AddToPlaylistDialogComponent, {
      width: '420px', panelClass: 'light-dialog', data: { song }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.musicService.addSongToPlaylist(result.playlistId, song);
        this.snackBar.open(`Added "${song.title}" to playlist ✓`, '', { duration: 2500 });
      }
    });
  }

  openLoginDialog(): void {
    this.dialog.open(LoginDialogComponent, { width: '420px', panelClass: 'light-dialog' });
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
