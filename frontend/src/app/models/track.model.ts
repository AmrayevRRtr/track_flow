export interface Track {
  id?: number;
  title: string;
  artist?: number;
  artist_id?: number;
  artist_name?: string;
  genre?: number;
  genre_id?: number;
  genre_name?: string;
  duration?: string;
  release_date?: Date | string;
  audio_file?: string | File;
  created_by?: number;
  created_at?: Date;
} 