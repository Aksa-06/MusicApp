import { Song } from './song.model';

export interface Playlist {
  id: string;
  name: string;
  songs: Song[];
  color: string;
}

export interface PlaylistDTO {
  id: string;
  name: string;
  songIds: number[];
  color: string;
}
