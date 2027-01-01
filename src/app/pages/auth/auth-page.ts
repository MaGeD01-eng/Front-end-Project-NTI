import { afterNextRender, Component, ElementRef, inject, Injector, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
  imports: [RouterLink],
  selector: 'app-auth-page',
  styleUrl: './auth-page.css',
  templateUrl: './auth-page.html',
})
export class AuthPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private ready = false;
  readonly mode = signal<'login' | 'register'>('login');
  readonly loginImage = 'https://images.unsplash.com/photo-1741896136331-10375875eff4?auto=format&fit=crop&w=1400&q=85';
  readonly registerImage = 'https://images.unsplash.com/photo-1653784097013-786a8965ea3b?auto=format&fit=crop&w=1400&q=85';
  readonly verifying = signal(false);
  readonly recoveryStep = signal<'none' | 'request' | 'reset'>('none');
  readonly pendingEmail = signal('');
  readonly loading = signal(false);
  readonly error = signal('');
  readonly message = signal('');

  constructor() {
    // Preload both photos so the cross-fade never waits on the network.
    [this.loginImage, this.registerImage].forEach((src) => { new Image().src = src; });
  }

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      const next = data['mode'] === 'register' ? 'register' : 'login';
      const before = this.ready && next !== this.mode() ? this.measure() : null;
      this.mode.set(next);
      if (before) afterNextRender(() => this.playSwap(before), { injector: this.injector });
      this.ready = true;
      this.verifying.set(false);
      this.recoveryStep.set('none');
      this.error.set('');
      this.message.set(this.mode() === 'login'
        ? (this.router.getCurrentNavigation()?.extras.state?.['message'] ?? history.state?.message ?? '')
        : '');
    });
  }

  login(event: Event, email: string, password: string): void {
    event.preventDefault();
    this.run(() => this.auth.login(email.trim(), password).subscribe({
      next: () => this.router.navigateByUrl('/account'),
      error: (error: unknown) => this.showError(error),
    }));
  }

  register(event: Event, name: string, email: string, password: string): void {
    event.preventDefault();
    this.pendingEmail.set(email.trim());
    this.run(() => this.auth.register(name.trim(), email.trim(), password).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.verifying.set(true);
        this.message.set(response.message ?? 'We sent a verification code to your email.');
      },
      error: (error: unknown) => this.showError(error),
    }));
  }

  verify(event: Event, otp: string): void {
    event.preventDefault();
    this.run(() => this.auth.verifyEmail(this.pendingEmail(), otp.trim()).subscribe({
      next: () => {
        this.loading.set(false);
        this.verifying.set(false);
        this.mode.set('login');
        this.message.set('Your email is verified. You can log in now.');
        this.router.navigate(['/login'], { state: { message: 'Your email is verified. You can log in now.' } });
      },
      error: (error: unknown) => this.showError(error),
    }));
  }

  startPasswordRecovery(): void {
    this.recoveryStep.set('request');
    this.error.set('');
    this.message.set('');
  }

  cancelPasswordRecovery(): void {
    this.recoveryStep.set('none');
    this.error.set('');
    this.message.set('');
  }

  requestPasswordReset(event: Event, email: string): void {
    event.preventDefault();
    this.pendingEmail.set(email.trim());
    this.run(() => this.auth.requestPasswordReset(email.trim()).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.recoveryStep.set('reset');
        this.message.set(response.message ?? 'A password reset code has been sent to your email.');
      },
      error: (error: unknown) => this.showError(error),
    }));
  }

  resendPasswordResetCode(): void {
    this.run(() => this.auth.requestPasswordReset(this.pendingEmail()).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.message.set(response.message ?? 'A new password reset code has been sent.');
      },
      error: (error: unknown) => this.showError(error),
    }));
  }

  resetPassword(event: Event, otp: string, newPassword: string, confirmPassword: string): void {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      this.error.set('The passwords do not match.');
      return;
    }
    this.run(() => this.auth.resetPassword(this.pendingEmail(), otp.trim(), newPassword).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.recoveryStep.set('none');
        this.message.set(response.message ?? 'Your password has been reset. Log in with your new password.');
      },
      error: (error: unknown) => this.showError(error),
    }));
  }

  private measure(): { card: number; visual: number } | null {
    const card = this.host.nativeElement.querySelector('.auth-card');
    const visual = this.host.nativeElement.querySelector('.auth-visual');
    if (!card || !visual) return null;
    return { card: card.getBoundingClientRect().left, visual: visual.getBoundingClientRect().left };
  }

  /** The form panel and the photo panel glide across and trade places. */
  private playSwap(before: { card: number; visual: number }): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = this.host.nativeElement;
    const card = root.querySelector<HTMLElement>('.auth-card');
    const visual = root.querySelector<HTMLElement>('.auth-visual');
    const copy = root.querySelector<HTMLElement>('.auth-visual-copy');
    if (!card || !visual) return;

    const timing = { duration: 700, easing: 'cubic-bezier(.7, 0, .2, 1)' };
    const cardShift = before.card - card.getBoundingClientRect().left;
    const visualShift = before.visual - visual.getBoundingClientRect().left;
    if (Math.abs(cardShift) > 1) card.animate([{ transform: `translateX(${cardShift}px)` }, { transform: 'translateX(0)' }], timing);
    if (Math.abs(visualShift) > 1) visual.animate([{ transform: `translateX(${visualShift}px)` }, { transform: 'translateX(0)' }], timing);
    copy?.animate(
      [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 450, delay: 300, easing: 'ease-out', fill: 'backwards' },
    );
  }

  private run(action: () => void): void {
    this.loading.set(true);
    this.error.set('');
    action();
  }

  private showError(value: unknown): void {
    const error = value as { error?: { message?: string }; message?: string };
    this.error.set(error.error?.message ?? error.message ?? 'Something went wrong. Please try again.');
    this.loading.set(false);
  }
}
