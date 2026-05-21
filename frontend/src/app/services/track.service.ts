import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Track } from '../models/track.model';

@Injectable({
  providedIn: 'root'
})
export class TrackService {
  private apiUrl = `${environment.apiUrl}tracks/`;

  constructor(private http: HttpClient) { }

  getTracks(): Observable<Track[]> {
    return this.http.get<Track[]>(this.apiUrl);
  }

  createTrack(track: Track): Observable<Track> {
    const formData = new FormData();
    const mappedData = { ...track };

    Object.keys(mappedData).forEach(key => {
      const value = mappedData[key as keyof Track];
      if (value === undefined || value === null || key === 'audio_file') {
        return;
      }
      if (key === 'artist') {
        formData.append('artist_id', String(value));
      } else if (key === 'genre') {
        const genreVal = String(value).trim();
        if (genreVal !== '') {
          formData.append('genre_id', genreVal);
        }
      } else {
        formData.append(key, String(value));
      }
    });

    if (track.audio_file && typeof track.audio_file !== 'string') {
      formData.append('audio_file', track.audio_file as unknown as File);
    }

    return this.http.post<Track>(this.apiUrl, formData);
  }
} 