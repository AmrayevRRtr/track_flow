import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Playlist } from '../models/playlist.model';

@Injectable({
  providedIn: 'root'
})
export class PlaylistService {
  private apiUrl = `${environment.apiUrl}playlists/`;

  constructor(private http: HttpClient) { }

  getPlaylists(): Observable<Playlist[]> {
    return this.http.get<Playlist[]>(this.apiUrl);
  }

  createPlaylist(playlist: Playlist): Observable<Playlist> {
    const body = {
      name: playlist.name,
      description: playlist.description ?? '',
      is_public: playlist.is_public ?? true,
      track_ids: playlist.tracks ?? [],
    };
    return this.http.post<Playlist>(this.apiUrl, body);
  }
} 