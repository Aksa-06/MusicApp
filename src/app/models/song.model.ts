export interface Song {
  id: number;
  title: string;
  artist: string;
  artistId: number;
  album: string;
  duration: number;
  genre: string;
  year: number;
  cover: string;
  color: string;
}

export enum Genre {
  ALL         = 'All',
  RNB_POP     = 'R&B / Pop',
  ALT_POP     = 'Alt-Pop',
  HIPHOP_RNB  = 'Hip-Hop / R&B',
  POP_DISCO   = 'Pop / Disco',
  POP_ROCK    = 'Pop / Rock',
  POP_COUNTRY = 'Pop / Country'
}

export const GENRES: string[] = Object.values(Genre);
