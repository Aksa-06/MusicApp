import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MusicService } from '../../core/services/music.service';
import { Playlist } from '../../models/playlist.model';
import { Song } from '../../models/song.model';

@Component({
  selector: 'app-add-to-playlist-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatListModule, MatIconModule],
  template: `
    <div class="dialog-container">
      <h2 mat-dialog-title>Add to Playlist</h2>
      <mat-dialog-content>
        <!-- Song preview -->
        <div class="song-preview">
          <span class="emoji">{{ data.song.cover }}</span>
          <div>
            <strong>{{ data.song.title }}</strong>
            <small>{{ data.song.artist }}</small>
          </div>
        </div>
        <!-- Playlist list -->
        <mat-nav-list>
          <mat-list-item *ngFor="let pl of playlists" (click)="select(pl)" class="playlist-item">
            <span class="pl-dot" [style.background]="pl.color"></span>
            <span matListItemTitle>{{ pl.name }}</span>
            <span matListItemLine>{{ pl.songs.length }} songs</span>
            <mat-icon matListItemMeta>add</mat-icon>
          </mat-list-item>
        </mat-nav-list>
        <p class="empty" *ngIf="playlists.length === 0">No playlists yet. Create one first!</p>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close>Cancel</button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container { padding: 8px; }
    .song-preview {
      display: flex; align-items: center; gap: 12px;
      padding: 12px; background: #f8f9fa; border-radius: 10px; margin-bottom: 12px;
      .emoji { font-size: 28px; }
      strong { display: block; font-size: 14px; }
      small { color: #6c757d; font-size: 12px; }
    }
    .playlist-item { cursor: pointer; border-radius: 8px !important; margin-bottom: 4px; }
    .pl-dot { width: 12px; height: 12px; border-radius: 50%; display: inline-block; margin-right: 10px; }
    .empty { color: #9ca3af; text-align: center; padding: 20px 0; }
  `]
})
export class AddToPlaylistDialogComponent implements OnInit {
  playlists: Playlist[] = [];

  constructor(
    private dialogRef: MatDialogRef<AddToPlaylistDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { song: Song },
    private musicService: MusicService
  ) {}

  ngOnInit(): void {
    this.musicService.playlists$.subscribe(pl => this.playlists = pl);
  }

  select(pl: Playlist): void {
    this.dialogRef.close({ playlistId: pl.id });
  }
}
