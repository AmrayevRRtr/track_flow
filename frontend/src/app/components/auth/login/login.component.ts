import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  submitted = false;
  error = '';
  returnUrl: string = '/';

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) { 
    // redirect to home if already logged in
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/']);
    }
  }

  registeredHint = false;

  ngOnInit(): void {
    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });

    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
    this.registeredHint = this.route.snapshot.queryParams['registered'] === 'true';
  }

  // convenience getter for easy access to form fields
  get f() { return this.loginForm.controls; }

  private formatApiError(error: { error?: Record<string, unknown> }): string {
    const body = error?.error;
    if (!body || typeof body !== 'object') {
      return 'Login failed. Please check your credentials.';
    }
    if (typeof body['detail'] === 'string') {
      return body['detail'];
    }
    if (Array.isArray(body['detail'])) {
      return (body['detail'] as { message?: string }[])
        .map(d => d?.message || String(d))
        .join(' ');
    }
    const parts = Object.entries(body).map(([key, val]) => {
      if (Array.isArray(val)) {
        return `${key}: ${val.join(', ')}`;
      }
      return `${key}: ${String(val)}`;
    });
    return parts.length ? parts.join(' ') : 'Login failed. Please check your credentials.';
  }

  onSubmit(): void {
    this.submitted = true;

    // stop here if form is invalid
    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.authService.login(this.f['username'].value, this.f['password'].value)
      .subscribe({
        next: () => {
          this.router.navigate([this.returnUrl]);
        },
        error: error => {
          this.error = this.formatApiError(error);
          this.loading = false;
        }
      });
  }
} 