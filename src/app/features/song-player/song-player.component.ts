import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSliderModule } from '@angular/material/slider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AudioService, PlaybackState } from '../../core/services/audio.service';
import { MusicService } from '../../core/services/music.service';
import { DurationPipe } from '../../shared/pipes/duration.pipe';
import { SpinCoverDirective } from '../../shared/directives/spin-cover.directive';

@Component({
  selector: 'app-song-player',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatCardModule, MatButtonModule, MatIconModule,
    MatSliderModule, MatTooltipModule,
    DurationPipe, SpinCoverDirective
  ],
  template: `
    <div class="player-bar" *ngIf="state">
      <!-- Song info -->
      <div class="song-info">
        <div class="cover-thumb" [appSpinCover]="state.isPlaying"
          [style.background]="coverBg">
          <span>{{ state.currentSong?.cover }}</span>
        </div>
        <div class="info-text" *ngIf="state.currentSong">
          <span class="track-title">{{ state.currentSong.title }}</span>
          <span class="track-artist">{{ state.currentSong.artist }}</span>
        </div>
        <button mat-icon-button class="fav-btn"
          *ngIf="state.currentSong"
          (click)="toggleFav()"
          [matTooltip]="isFav ? 'Remove favourite' : 'Add to favourites'">
          <mat-icon [style.color]="isFav ? '#ec4899' : ''">
            {{ isFav ? 'favorite' : 'favorite_border' }}
          </mat-icon>
        </button>
      </div>

      <!-- Controls + progress -->
      <div class="controls-center">
        <div class="control-btns">
          <button mat-icon-button matTooltip="Shuffle" (click)="audioService.toggleShuffle()"
            [style.opacity]="state.shuffle ? '1' : '0.4'"
            [style.color]="state.shuffle ? '#8b5cf6' : 'white'">
            <mat-icon>shuffle</mat-icon>
          </button>
          <button mat-icon-button (click)="audioService.skipPrev()">
            <mat-icon>skip_previous</mat-icon>
          </button>
          <button mat-fab class="play-fab" (click)="audioService.togglePlay()" [disabled]="!state.currentSong">
            <mat-icon>{{ state.isPlaying ? 'pause' : 'play_arrow' }}</mat-icon>
          </button>
          <button mat-icon-button (click)="audioService.skipNext()">
            <mat-icon>skip_next</mat-icon>
          </button>
          <button mat-icon-button matTooltip="Repeat" (click)="audioService.toggleRepeat()"
            [style.opacity]="state.repeat ? '1' : '0.4'"
            [style.color]="state.repeat ? '#8b5cf6' : 'white'">
            <mat-icon>repeat</mat-icon>
          </button>
        </div>

        <!-- MatSlider progress bar -->
        <div class="progress-row">
          <span class="time">{{ elapsed | duration }}</span>
          <mat-slider class="progress-slider" min="0" max="100" step="0.1" discrete>
            <input matSliderThumb [value]="state.progress" (valueChange)="onSeek($event)">
          </mat-slider>
          <span class="time">{{ totalDuration | duration }}</span>
        </div>
      </div>

      <!-- Volume MatSlider -->
      <div class="volume-section">
        <mat-icon class="vol-icon">volume_up</mat-icon>
        <mat-slider class="volume-slider" min="0" max="100" step="1">
          <input matSliderThumb [value]="state.volume" (valueChange)="onVolume($event)">
        </mat-slider>
      </div>
    </div>
  `,
  styleUrls: ['./song-player.component.scss']
})
export class SongPlayerComponent implements OnInit, OnDestroy {
  state!: PlaybackState;
  isFav = false;
  private destroy$ = new Subject<void>();

  constructor(public audioService: AudioService, private musicService: MusicService) {}

  ngOnInit(): void {
    this.audioService.state$.pipe(takeUntil(this.destroy$)).subscribe(s => {
      this.state = s;
      if (s.currentSong) {
        this.isFav = this.musicService.isFavourite(s.currentSong.id);
      }
    });
  }

  get coverBg(): string {
    const color = this.state?.currentSong?.color ?? '#1a1a2e';
    return `linear-gradient(135deg, ${color}, #0f0f23)`;
  }

  get elapsed(): number {
    if (!this.state?.currentSong) return 0;
    return Math.floor(this.state.currentSong.duration * this.state.progress / 100);
  }

  get totalDuration(): number {
    return this.state?.currentSong?.duration ?? 0;
  }

  onSeek(val: number): void { this.audioService.seek(val); }
  onVolume(val: number): void { this.audioService.setVolume(val); }

  toggleFav(): void {
    if (this.state.currentSong) {
      this.musicService.toggleFavourite(this.state.currentSong.id);
    }
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
