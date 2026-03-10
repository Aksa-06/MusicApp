import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MusicService } from '../../core/services/music.service';
import { AudioService } from '../../core/services/audio.service';
import { Artist } from '../../models/artist.model';
import { Song } from '../../models/song.model';
import { Album } from '../../models/album.model';
import { DurationPipe } from '../../shared/pipes/duration.pipe';

@Component({
  selector: 'app-artist-detail',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    MatCardModule, MatButtonModule, MatIconModule,
    MatTabsModule, MatProgressSpinnerModule, DurationPipe
  ],
  template: `
    <div class="artist-container" *ngIf="!loading; else spinner">

      <!-- Artists Grid -->
      <ng-container *ngIf="!selectedArtist">
        <h1 class="page-title">Artists</h1>
        <div class="artists-grid">
          <mat-card class="artist-card" *ngFor="let a of artists" (click)="selectArtist(a)">
            <div class="artist-avatar">{{ a.image }}</div>
            <mat-card-content>
              <h3>{{ a.name }}</h3>
              <p class="genre-tag">{{ a.genre }}</p>
              <p class="followers">{{ a.followers }} followers</p>
            </mat-card-content>
          </mat-card>
        </div>
      </ng-container>

      <!-- Artist Detail -->
      <ng-container *ngIf="selectedArtist">
        <button mat-button class="back-btn" (click)="selectedArtist = null">
          <mat-icon>arrow_back</mat-icon> Back to Artists
        </button>

        <div class="artist-hero">
          <div class="hero-avatar">{{ selectedArtist.image }}</div>
          <div class="hero-info">
            <p class="hero-label">Artist</p>
            <h1>{{ selectedArtist.name }}</h1>
            <p class="hero-genre">{{ selectedArtist.genre }}</p>
            <p class="hero-country"><mat-icon>public</mat-icon> {{ selectedArtist.country }}</p>
            <p class="hero-bio">{{ selectedArtist.bio }}</p>
            <div class="hero-actions">
              <button mat-raised-button color="primary" (click)="playAll()">
                <mat-icon>play_arrow</mat-icon> Play All
              </button>
              <span class="followers-badge">{{ selectedArtist.followers }} followers</span>
            </div>
          </div>
        </div>

        <!-- MatTabs: Top Tracks / Albums -->
        <mat-tab-group class="artist-tabs" animationDuration="200ms">
          <mat-tab label="Top Tracks">
            <div class="tracks-list">
              <div class="track-row" *ngFor="let s of artistSongs; let i = index"
                (click)="playTrack(s)"
                [class.playing]="isTrackPlaying(s.id)">
                <span class="track-num">{{ i + 1 }}</span>
                <span class="track-emoji">{{ s.cover }}</span>
                <div class="track-info">
                  <span class="t-title">{{ s.title }}</span>
                  <span class="t-album">{{ s.album }} · {{ s.year }}</span>
                </div>
                <span class="t-dur">{{ s.duration | duration }}</span>
              </div>
            </div>
          </mat-tab>
          <mat-tab label="Albums">
            <div class="albums-mini-grid">
              <div class="album-mini-card" *ngFor="let al of artistAlbums"
                [routerLink]="['/albums']" [queryParams]="{album: al.title}">
                <span class="al-emoji">{{ al.cover }}</span>
                <p class="al-title">{{ al.title }}</p>
                <p class="al-year">{{ al.year }} · {{ al.tracks }} tracks</p>
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>
      </ng-container>
    </div>

    <ng-template #spinner>
      <div class="spinner-center"><mat-spinner diameter="40"></mat-spinner></div>
    </ng-template>
  `,
  styleUrls: ['./artist-detail.component.scss']
})
export class ArtistDetailComponent implements OnInit, OnDestroy {
  artists: Artist[] = [];
  selectedArtist: Artist | null = null;
  artistSongs: Song[] = [];
  artistAlbums: Album[] = [];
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
    this.musicService.getArtists().pipe(takeUntil(this.destroy$)).subscribe(a => {
      this.artists = a;
      this.loading = false;
    });

    this.audioService.state$.pipe(takeUntil(this.destroy$)).subscribe(s => {
      this.currentSongId  = s.currentSong?.id ?? null;
      this.isPlayingState = s.isPlaying;
    });
  }

  isTrackPlaying(songId: number): boolean {
    return this.currentSongId === songId && this.isPlayingState;
  }

  selectArtist(a: Artist): void {
    this.selectedArtist = a;
    this.musicService.getSongsByArtist(a.id).pipe(takeUntil(this.destroy$))
      .subscribe(s => this.artistSongs = s);
    this.musicService.getAlbumsByArtist(a.id).pipe(takeUntil(this.destroy$))
      .subscribe(al => this.artistAlbums = al);
  }

  playTrack(song: Song): void { this.audioService.play(song, this.artistSongs); }

  playAll(): void {
    if (this.artistSongs.length) {
      this.audioService.play(this.artistSongs[0], this.artistSongs);
    }
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
