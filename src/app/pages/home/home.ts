import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Card } from '../../component/card/card';
import { Iproduct } from '../../models/iproduct';
import { ProductService } from '../../services/product-service';

@Component({
  imports: [RouterLink, Card],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home implements OnInit, OnDestroy {
  private readonly productService = inject(ProductService);
  readonly featuredProducts = signal<Iproduct[]>([]);
  readonly activeSlide = signal(0);
  readonly heroSlides = [
    { image: 'https://images.unsplash.com/photo-1741896136331-10375875eff4?auto=format&fit=crop&w=2200&q=85', alt: 'Skincare serum bottles arranged on a soft pink surface' },
    { image: 'https://images.unsplash.com/photo-1635011340525-87de5b4f170e?auto=format&fit=crop&w=2200&q=85', alt: 'Pink liquid lipstick collection' },
    { image: 'https://images.unsplash.com/photo-1630573133526-8d090e0269af?auto=format&fit=crop&w=2200&q=85', alt: 'Pink perfume bottle and flower' },
  ];
  private slideTimer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.slideTimer = setInterval(() => this.showSlide(this.activeSlide() + 1), 5000);
    this.productService.getProducts(1, 3).subscribe({
      next: (response) => this.featuredProducts.set(response.data ?? []),
      error: () => this.featuredProducts.set([]),
    });
  }

  ngOnDestroy(): void {
    if (this.slideTimer) clearInterval(this.slideTimer);
  }

  showSlide(index: number): void {
    this.activeSlide.set((index + this.heroSlides.length) % this.heroSlides.length);
  }
}
