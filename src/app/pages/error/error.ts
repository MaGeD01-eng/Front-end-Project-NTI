import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  imports: [],
  selector: 'app-error',
  styleUrl: './error.css',
  templateUrl: './error.html',
})
export class Error {
  constructor(private router: Router) {}
  backHome() {
    this.router.navigate(['/home']);
  }
}
