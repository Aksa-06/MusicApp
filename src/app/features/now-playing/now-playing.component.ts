import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSliderModule } from '@angular/material/slider';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AudioService, PlaybackState } from '../../core/services/audio.service';
import { MusicService } from '../../core/services/music.service';
import { Song } from '../../models/song.model';
import { DurationPipe } from '../../shared/pipes/duration.pipe';
import { SpinCoverDirective } from '../../shared/directives/spin-cover.directive';

@Component({
  selector: 'app-now-playing',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule,
    MatButtonModule, MatIconModule, MatSliderModule,
    MatCardModule, MatTooltipModule,
    DurationPipe, SpinCoverDirective
  ],
  template: `
    <div class="np-container">
      <h1 class="page-title">Now Playing</h1>

      <ng-container *ngIf="currentSong; else noSong">
        <div class="np-card">
          <!-- Spinning album art -->
          <div class="album-art" [appSpinCover]="isPlaying" [style.background]="coverBg">
            <span class="art-emoji">{{ currentSong.cover }}</span>
          </div>

          <!-- Track info -->
          <div class="track-info">
            <p class="track-title">{{ currentSong.title }}</p>
            <p class="track-artist">{{ currentSong.artist }}</p>
            <p class="track-album">{{ currentSong.album }} · {{ currentSong.year }}</p>
          </div>

          <!-- Progress MatSlider -->
          <div class="progress-section">
            <mat-slider class="progress-bar" min="0" max="100" step="0.5">
              <input matSliderThumb [value]="progress" (valueChange)="audioService.seek($event)">
            </mat-slider>
            <div class="time-row">
              <span>{{ elapsed | duration }}</span>
              <span>{{ currentSong.duration | duration }}</span>
            </div>
          </div>

          <!-- Controls -->
          <div class="controls">
            <button mat-icon-button [style.opacity]="shuffle ? '1' : '0.4'" (click)="audioService.toggleShuffle()">
              <mat-icon [style.color]="shuffle ? '#8b5cf6' : 'white'">shuffle</mat-icon>
            </button>
            <button mat-icon-button class="ctrl-btn" (click)="audioService.skipPrev()">
              <mat-icon>skip_previous</mat-icon>
            </button>
            <button mat-fab class="play-fab" (click)="audioService.togglePlay()">
              <mat-icon>{{ isPlaying ? 'pause' : 'play_arrow' }}</mat-icon>
            </button>
            <button mat-icon-button class="ctrl-btn" (click)="audioService.skipNext()">
              <mat-icon>skip_next</mat-icon>
            </button>
            <button mat-icon-button [style.opacity]="repeat ? '1' : '0.4'" (click)="audioService.toggleRepeat()">
              <mat-icon [style.color]="repeat ? '#8b5cf6' : 'white'">repeat</mat-icon>
            </button>
          </div>

          <!-- Volume MatSlider -->
          <div class="volume-section">
            <mat-icon class="vol-icon">volume_down</mat-icon>
            <mat-slider class="vol-slider" min="0" max="100" step="1">
              <input matSliderThumb [value]="volume" (valueChange)="audioService.setVolume($event)">
            </mat-slider>
            <mat-icon class="vol-icon">volume_up</mat-icon>
            <span class="vol-val">{{ volume }}%</span>
          </div>

          <!-- Favourite toggle -->
          <button mat-stroked-button class="fav-toggle" (click)="toggleFav()">
            <mat-icon [style.color]="isFav ? '#ec4899' : ''">
              {{ isFav ? 'favorite' : 'favorite_border' }}
            </mat-icon>
            {{ isFav ? 'Remove from Favourites' : 'Add to Favourites' }}
          </button>
        </div>
      </ng-container>

      <ng-template #noSong>
        <div class="no-song">
          <div class="idle-disc">🎵</div>
          <p>Nothing playing yet</p>
          <button mat-raised-button color="primary" routerLink="/songs">Browse Songs</button>
        </div>
      </ng-template>

      <!-- Queue -->
      <div class="queue-section" *ngIf="queue.length > 1">
        <h3 class="queue-title">Queue</h3>
        <div class="queue-list">
          <div class="queue-row" *ngFor="let s of queue; let i = index"
            (click)="playFromQueue(s)"
            [class.current]="s.id === currentSong?.id">
            <span class="q-num">{{ i + 1 }}</span>
            <span class="q-emoji">{{ s.cover }}</span>
            <div class="q-info">
              <p class="q-title">{{ s.title }}</p>
              <p class="q-artist">{{ s.artist }}</p>
            </div>
            <span class="q-dur">{{ s.duration | duration }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./now-playing.component.scss']
})
export class NowPlayingComponent implements OnInit, OnDestroy {
  // Flat properties instead of nested state object — avoids all optional chaining in template
  currentSong: Song | null = null;
  isPlaying = false;
  progress = 0;
  volume = 75;
  shuffle = false;
  repeat = false;
  queue: Song[] = [];
  isFav = false;

  private destroy$ = new Subject<void>();

  constructor(public audioService: AudioService, private musicService: MusicService) {}

  ngOnInit(): void {
    this.audioService.state$.pipe(takeUntil(this.destroy$)).subscribe((s: PlaybackState) => {
      this.currentSong = s.currentSong;
      this.isPlaying   = s.isPlaying;
      this.progress    = s.progress;
      this.volume      = s.volume;
      this.shuffle     = s.shuffle;
      this.repeat      = s.repeat;
      this.queue       = s.queue;
      if (s.currentSong) {
        this.isFav = this.musicService.isFavourite(s.currentSong.id);
      }
    });
  }

  get coverBg(): string {
    return `linear-gradient(135deg, ${this.currentSong?.color ?? '#1a1a2e'}, #0f0f23)`;
  }

  get elapsed(): number {
    if (!this.currentSong) return 0;
    return Math.floor(this.currentSong.duration * this.progress / 100);
  }

  toggleFav(): void {
    if (this.currentSong) {
      this.musicService.toggleFavourite(this.currentSong.id);
    }
  }

  playFromQueue(song: Song): void {
    this.audioService.play(song, this.queue);
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
