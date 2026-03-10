import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface UserProfile {
  email: string;
  name: string;
  loggedIn: boolean;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private userSubject = new BehaviorSubject<UserProfile>({
    email: '',
    name: '',
    loggedIn: false
  });
  user$ = this.userSubject.asObservable();

  private themeSubject = new BehaviorSubject<'dark' | 'light'>('dark');
  theme$ = this.themeSubject.asObservable();

  login(email: string, password: string): boolean {
    // Mock auth – in production this would call an API
    if (email && password.length >= 6) {
      const name = email.split('@')[0];
      this.userSubject.next({ email, name, loggedIn: true });
      return true;
    }
    return false;
  }

  logout(): void {
    this.userSubject.next({ email: '', name: '', loggedIn: false });
  }

  toggleTheme(): void {
    const next = this.themeSubject.value === 'dark' ? 'light' : 'dark';
    this.themeSubject.next(next);
    document.body.className = next + '-theme';
  }

  get isLoggedIn(): boolean {
    return this.userSubject.value.loggedIn;
  }

  get currentUser(): UserProfile {
    return this.userSubject.value;
  }
}
