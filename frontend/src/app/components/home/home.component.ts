import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { GenreService } from '../../services/genre.service';
import { AuthService } from '../../services/auth.service';
import { Genre } from '../../models/genre.model';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  genres: Genre[] = [];
  loading = false;
  error = '';
  currentUser$: Observable<User | null>;

  constructor(
    private genreService: GenreService,
    private authService: AuthService,
  ) {
    this.currentUser$ = this.authService.currentUser;
  }

  ngOnInit(): void {
    this.loading = true;
    this.genreService.getGenres().subscribe({
      next: (genres) => {
        this.genres = genres.slice(0, 5); // Get only first 5 genres
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load genres. Please try again later.';
        this.loading = false;
        console.error('Error loading genres', error);
      }
    });
  }
} 