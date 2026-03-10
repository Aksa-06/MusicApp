import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { Playlist } from '../../models/playlist.model';

const COLORS = ['#8b5cf6','#ec4899','#06b6d4','#10b981','#f59e0b','#ef4444'];

@Component({
  selector: 'app-playlist-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <div class="dialog-container">
      <h2 mat-dialog-title>{{ data.playlist ? 'Edit Playlist' : 'New Playlist' }}</h2>
      <mat-dialog-content>
        <!-- Reactive form for playlist -->
        <form [formGroup]="form" class="form-body">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Playlist Name</mat-label>
            <input matInput formControlName="name" placeholder="My Awesome Playlist">
            <mat-error *ngIf="form.get('name')?.hasError('required')">Name is required</mat-error>
            <mat-error *ngIf="form.get('name')?.hasError('minlength')">At least 2 characters</mat-error>
          </mat-form-field>
          <label class="color-label">Accent Colour</label>
          <div class="color-swatches">
            <div *ngFor="let c of colors" class="swatch"
              [style.background]="c"
              [class.selected]="form.get('color')?.value === c"
              (click)="form.get('color')?.setValue(c)">
              <span *ngIf="form.get('color')?.value === c">✓</span>
            </div>
          </div>
        </form>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close>Cancel</button>
        <button mat-raised-button color="primary" (click)="save()" [disabled]="form.invalid">
          {{ data.playlist ? 'Save Changes' : 'Create' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container { padding: 8px; }
    .form-body { display: flex; flex-direction: column; gap: 10px; padding-top: 8px; }
    .full-width { width: 100%; }
    .color-label { font-size: 13px; font-weight: 600; color: #495057; }
    .color-swatches { display: flex; gap: 10px; flex-wrap: wrap; padding: 4px 0; }
    .swatch {
      width: 32px; height: 32px; border-radius: 50%; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      color: white; font-size: 14px; font-weight: 700;
      transition: transform 0.15s; border: 2px solid transparent;
      &:hover { transform: scale(1.15); }
      &.selected { border-color: white; transform: scale(1.15); }
    }
  `]
})
export class PlaylistFormDialogComponent implements OnInit {
  form!: FormGroup;
  colors = COLORS;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<PlaylistFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { playlist: Playlist | null }
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name:  [this.data.playlist?.name || '', [Validators.required, Validators.minLength(2)]],
      color: [this.data.playlist?.color || COLORS[0]]
    });
  }

  save(): void {
    if (this.form.valid) this.dialogRef.close(this.form.value);
  }
}
