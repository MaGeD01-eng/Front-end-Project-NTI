import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
  imports: [RouterLink],
  selector: 'app-account',
  styleUrl: './account.css',
  templateUrl: './account.html',
})
export class Account implements OnInit {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly editing = signal(false);
  readonly error = signal('');
  readonly message = signal('');

  ngOnInit(): void {
    this.auth.getProfile().subscribe({
      next: () => this.loading.set(false),
      error: (error: unknown) => {
        this.loading.set(false);
        const response = error as { error?: { message?: string } };
        this.error.set(response.error?.message ?? 'We could not load your account. Please sign in again.');
        this.auth.logout();
        this.router.navigate(['/login'], { state: { message: 'Please sign in again to access your account.' } });
      },
    });
  }

  saveProfile(name: string, email: string): void {
    this.saving.set(true);
    this.error.set('');
    this.message.set('');
    this.auth.updateProfile(name.trim(), email.trim()).subscribe({
      next: () => {
        this.saving.set(false);
        this.editing.set(false);
        this.message.set('Your account details have been saved.');
      },
      error: (error: unknown) => {
        this.saving.set(false);
        const response = error as { error?: { message?: string } };
        this.error.set(response.error?.message ?? 'We could not save your account details. Please try again.');
      },
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/home');
  }
}
