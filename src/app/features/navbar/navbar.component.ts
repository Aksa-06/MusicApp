import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDialogModule } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { UserService } from '../../core/services/user.service';
import { MusicService } from '../../core/services/music.service';
import { UserProfile } from '../../core/services/user.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule,
    MatToolbarModule, MatButtonModule, MatIconModule,
    MatInputModule, MatFormFieldModule, MatMenuModule,
    MatBadgeModule, MatDialogModule
  ],
  template: `
    <mat-toolbar class="navbar">
      <!-- Brand -->
      <div class="brand" routerLink="/songs">
        <div class="brand-icon">🎵</div>
        <span class="brand-name">Aura</span>
      </div>

      <!-- Nav Links -->
      <nav class="nav-links">
        <a routerLink="/songs"      routerLinkActive="active" mat-button>
          <mat-icon>music_note</mat-icon> Songs
        </a>
        <a routerLink="/albums"     routerLinkActive="active" mat-button>
          <mat-icon>album</mat-icon> Albums
        </a>
        <a routerLink="/artists"    routerLinkActive="active" mat-button>
          <mat-icon>mic</mat-icon> Artists
        </a>
        <a routerLink="/playlists"  routerLinkActive="active" mat-button>
          <mat-icon>queue_music</mat-icon> Playlists
        </a>
        <a routerLink="/favourites" routerLinkActive="active" mat-button>
          <mat-icon
            [matBadge]="favCount > 0 ? favCount.toString() : ''"
            [matBadgeHidden]="favCount === 0"
            matBadgeColor="warn"
            matBadgeSize="small">favorite</mat-icon> Favourites
        </a>
        <a routerLink="/now-playing" routerLinkActive="active" mat-button>
          <mat-icon>equalizer</mat-icon> Now Playing
        </a>
      </nav>

      <span class="spacer"></span>

      <!-- Search -->
      <div class="search-wrap">
        <mat-icon class="search-icon">search</mat-icon>
        <input class="search-input" [(ngModel)]="searchTerm"
          (ngModelChange)="onSearch($event)"
          placeholder="Search songs, artists…" />
      </div>

      <!-- User menu -->
      <button mat-icon-button [matMenuTriggerFor]="userMenu" class="user-btn">
        <mat-icon>{{ user?.loggedIn ? 'account_circle' : 'person_outline' }}</mat-icon>
      </button>
      <mat-menu #userMenu="matMenu">
        <div class="user-menu-header" *ngIf="user?.loggedIn">
          <strong>{{ user?.name }}</strong>
          <small>{{ user?.email }}</small>
        </div>
        <button mat-menu-item *ngIf="!user?.loggedIn" (click)="openLogin()">
          <mat-icon>login</mat-icon> Sign In
        </button>
        <button mat-menu-item *ngIf="user?.loggedIn" (click)="logout()">
          <mat-icon>logout</mat-icon> Sign Out
        </button>
      </mat-menu>
    </mat-toolbar>
  `,
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit, OnDestroy {
  searchTerm = '';
  user: UserProfile | null = null;
  favCount = 0;
  private destroy$ = new Subject<void>();

  constructor(
    public userService: UserService,
    private musicService: MusicService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.userService.user$.pipe(takeUntil(this.destroy$))
      .subscribe(u => this.user = u);

    this.musicService.favourites$.pipe(takeUntil(this.destroy$))
      .subscribe(favs => this.favCount = favs.size);
  }

  onSearch(term: string): void {
    this.router.navigate(['/songs'], { queryParams: { q: term } });
  }

  openLogin(): void {
    this.router.navigate(['/songs'], { queryParams: { login: 'true' } });
  }

  logout(): void {
    this.userService.logout();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
