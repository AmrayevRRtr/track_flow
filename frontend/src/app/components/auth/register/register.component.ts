import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  loading = false;
  submitted = false;
  error = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/']);
    }
  }

  ngOnInit(): void {
    this.registerForm = this.formBuilder.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  // convenience getter for easy access to form fields
  get f() { return this.registerForm.controls; }

  onSubmit(): void {
    this.submitted = true;

    // stop here if form is invalid
    if (this.registerForm.invalid) {
      return;
    }

    this.loading = true;
    const { username, email, password } = this.registerForm.value;
    this.authService.register({ username, email, password })
      .subscribe({
        next: () => {
          this.router.navigate(['/']);
        },
        error: error => {
          this.error = this.formatApiError(error);
          this.loading = false;
        }
      });
  }

  private formatApiError(error: { error?: Record<string, unknown> }): string {
    const body = error?.error;
    if (!body || typeof body !== 'object') {
      return 'Registration failed. Please try again.';
    }
    if (typeof body['detail'] === 'string') {
      return body['detail'];
    }
    const parts = Object.entries(body).map(([key, val]) => {
      if (Array.isArray(val)) {
        return `${key}: ${val.join(', ')}`;
      }
      return `${key}: ${String(val)}`;
    });
    return parts.length ? parts.join(' ') : 'Registration failed. Please try again.';
  }
} 