import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Song } from '../../../models/song.model';
import { DurationPipe } from '../../pipes/duration.pipe';
import { SpinCoverDirective } from '../../directives/spin-cover.directive';

@Component({
  selector: 'app-song-card',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule, MatTooltipModule, DurationPipe, SpinCoverDirective],
  template: `
    <mat-card class="song-card" [class.active]="isPlaying" [style.--card-color]="song.color">
      <!-- Gradient top bar when playing -->
      <div class="playing-bar" *ngIf="isPlaying"></div>

      <!-- Cover Art -->
      <div class="cover-wrap" (click)="play.emit(song)">
        <div class="cover-art" [appSpinCover]="isPlaying">
          <span class="cover-emoji">{{ song.cover }}</span>
        </div>
        <!-- Play overlay -->
        <div class="play-overlay">
          <button mat-fab color="primary" class="play-btn" (click)="play.emit(song); $event.stopPropagation()">
            <mat-icon>{{ isPlaying ? 'pause' : 'play_arrow' }}</mat-icon>
          </button>
        </div>
        <!-- EQ bars -->
        <div class="eq-bars" *ngIf="isPlaying">
          <span></span><span></span><span></span>
        </div>
      </div>

      <mat-card-content class="card-info">
        <p class="song-title" [matTooltip]="song.title">{{ song.title }}</p>
        <p class="song-artist">{{ song.artist }}</p>
        <div class="song-meta">
          <span class="genre-badge">{{ song.genre }}</span>
          <span class="duration">{{ song.duration | duration }}</span>
        </div>
      </mat-card-content>

      <mat-card-actions class="card-actions">
        <button mat-icon-button [matTooltip]="isFavourite ? 'Remove favourite' : 'Add to favourites'"
          (click)="toggleFav.emit(song.id); $event.stopPropagation()">
          <mat-icon [style.color]="isFavourite ? '#ec4899' : ''">
            {{ isFavourite ? 'favorite' : 'favorite_border' }}
          </mat-icon>
        </button>
        <button mat-icon-button matTooltip="Add to playlist"
          (click)="addToPlaylist.emit(song); $event.stopPropagation()">
          <mat-icon>playlist_add</mat-icon>
        </button>
      </mat-card-actions>
    </mat-card>
  `,
  styleUrls: ['./song-card.component.scss']
})
export class SongCardComponent {
  @Input() song!: Song;
  @Input() isPlaying = false;
  @Input() isFavourite = false;

  @Output() play          = new EventEmitter<Song>();
  @Output() toggleFav     = new EventEmitter<number>();
  @Output() addToPlaylist = new EventEmitter<Song>();
}
