import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Navbar } from '../../component/navbar/navbar';
import { Footer } from '../../component/footer/footer';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { ToastHost } from '../../component/toast/toast-host';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

@Component({
  imports: [Navbar, Footer, RouterOutlet, ToastHost],
  selector: 'app-main-layout',
  styleUrl: './main-layout.css',
  templateUrl: './main-layout.html',
})
export class MainLayout {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly hideNavbar = signal(false);

  constructor() {
    this.updateNavbarVisibility();
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(() => this.updateNavbarVisibility());
  }

  private updateNavbarVisibility(): void {
    const path = this.router.url.split('?')[0].split('#')[0];
    this.hideNavbar.set(path === '/login' || path === '/register');
  }
}
