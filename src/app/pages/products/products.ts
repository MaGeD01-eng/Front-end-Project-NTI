import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { Card } from '../../component/card/card';
import { ProductService } from '../../services/product-service';
import { ToastService } from '../../services/toast.service';
import { userFriendlyError } from '../../utils/user-friendly-error';
import { Iproduct } from '../../models/iproduct';

@Component({
  imports: [Card],
  selector: 'app-products',
  styleUrl: './products.css',
  templateUrl: './products.html',
})
export class Products implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly searchChanges = new Subject<string>();
  readonly products = signal<Iproduct[]>([]);
  readonly productCount = signal(0);
  readonly page = signal(1);
  readonly limit = 12;
  readonly loading = signal(true);
  readonly error = signal('');
  readonly search = signal('');
  readonly category = signal('');
  readonly sort = signal('-createdAt');
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.productCount() / this.limit)));

  ngOnInit(): void {
    this.searchChanges.pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.search.set(value);
        this.page.set(1);
        this.loadProducts();
      });
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.category.set(params.get('category') ?? '');
      this.page.set(1);
      this.loadProducts();
    });
  }

  updateSearch(value: string): void {
    this.search.set(value);
    this.searchChanges.next(value);
  }

  updateCategory(value: string): void {
    this.category.set(value);
    this.page.set(1);
    this.loadProducts();
  }

  updateSort(value: string): void {
    this.sort.set(value);
    this.page.set(1);
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.error.set('');
    this.productService.getProducts(this.page(), this.limit, {
      search: this.search(),
      category: this.category(),
      sort: this.sort(),
    }).subscribe({
      next: (response) => {
        this.products.set(response.data ?? []);
        this.productCount.set(response.productCount ?? 0);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        const message = userFriendlyError(err, 'load');
        this.error.set(message);
        this.toast.error(message);
        this.loading.set(false);
      },
    });
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) { this.page.set(page); this.loadProducts(); }
  }
}
