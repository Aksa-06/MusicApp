import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './features/navbar/navbar.component';
import { SongPlayerComponent } from './features/song-player/song-player.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, SongPlayerComponent],
  template: `
    <div class="app-shell">
      <!-- Sticky top navbar -->
      <app-navbar></app-navbar>

      <!-- Routed page content -->
      <main class="page-content">
        <router-outlet></router-outlet>
      </main>

      <!-- Persistent bottom player bar -->
      <app-song-player></app-song-player>
    </div>
  `,
  styles: [`
    .app-shell {
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
      background: #0d0f1e;
    }
    .page-content {
      flex: 1;
      overflow-y: auto;
      &::-webkit-scrollbar { width: 4px; }
      &::-webkit-scrollbar-track { background: transparent; }
      &::-webkit-scrollbar-thumb { background: #2d2f4a; border-radius: 4px; }
    }
  `]
})
export class AppComponent {}
