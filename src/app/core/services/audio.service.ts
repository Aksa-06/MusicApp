import { Injectable } from '@angular/core';
import { BehaviorSubject, interval, Subscription } from 'rxjs';
import { Song } from '../../models/song.model';

export interface PlaybackState {
  currentSong: Song | null;
  isPlaying: boolean;
  progress: number;      // 0–100
  volume: number;        // 0–100
  shuffle: boolean;
  repeat: boolean;
  queue: Song[];
  queueIndex: number;
}

@Injectable({ providedIn: 'root' })
export class AudioService {

  private state: PlaybackState = {
    currentSong: null,
    isPlaying: false,
    progress: 0,
    volume: 75,
    shuffle: false,
    repeat: false,
    queue: [],
    queueIndex: 0
  };

  private stateSubject = new BehaviorSubject<PlaybackState>({ ...this.state });
  state$ = this.stateSubject.asObservable();

  private timerSub: Subscription | null = null;

  // ── Play controls ─────────────────────────────────────────────────────────

  play(song: Song, queue: Song[] = []): void {
    const q = queue.length > 0 ? queue : [song];
    const idx = q.findIndex(s => s.id === song.id);
    this.state = {
      ...this.state,
      currentSong: song,
      isPlaying: true,
      progress: 0,
      queue: q,
      queueIndex: idx >= 0 ? idx : 0
    };
    this.emit();
    this.startTimer();
  }

  togglePlay(): void {
    if (!this.state.currentSong) return;
    this.state = { ...this.state, isPlaying: !this.state.isPlaying };
    this.emit();
    this.state.isPlaying ? this.startTimer() : this.stopTimer();
  }

  skipNext(): void {
    const { queue, queueIndex, shuffle, repeat } = this.state;
    if (!queue.length) return;
    let nextIdx: number;
    if (shuffle) {
      nextIdx = Math.floor(Math.random() * queue.length);
    } else if (repeat) {
      nextIdx = queueIndex;
    } else {
      nextIdx = (queueIndex + 1) % queue.length;
    }
    this.play(queue[nextIdx], queue);
  }

  skipPrev(): void {
    const { queue, queueIndex } = this.state;
    if (!queue.length) return;
    const prevIdx = (queueIndex - 1 + queue.length) % queue.length;
    this.play(queue[prevIdx], queue);
  }

  seek(percent: number): void {
    this.state = { ...this.state, progress: Math.min(100, Math.max(0, percent)) };
    this.emit();
  }

  setVolume(vol: number): void {
    this.state = { ...this.state, volume: vol };
    this.emit();
  }

  toggleShuffle(): void {
    this.state = { ...this.state, shuffle: !this.state.shuffle };
    this.emit();
  }

  toggleRepeat(): void {
    this.state = { ...this.state, repeat: !this.state.repeat };
    this.emit();
  }

  // ── Timer (simulates HTMLAudioElement progress) ───────────────────────────

  private startTimer(): void {
    this.stopTimer();
    this.timerSub = interval(500).subscribe(() => {
      if (!this.state.isPlaying || !this.state.currentSong) return;
      const step = (100 / this.state.currentSong.duration) * 0.5;
      const newProgress = this.state.progress + step;
      if (newProgress >= 100) {
        this.state = { ...this.state, progress: 0, isPlaying: false };
        this.emit();
        this.stopTimer();
        if (this.state.repeat || this.state.queue.length > 1) {
          setTimeout(() => this.skipNext(), 500);
        }
      } else {
        this.state = { ...this.state, progress: newProgress };
        this.emit();
      }
    });
  }

  private stopTimer(): void {
    this.timerSub?.unsubscribe();
    this.timerSub = null;
  }

  private emit(): void {
    this.stateSubject.next({ ...this.state });
  }
}
