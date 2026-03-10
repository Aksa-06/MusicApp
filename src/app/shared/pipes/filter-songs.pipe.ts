import { Pipe, PipeTransform } from '@angular/core';
import { Song } from '../../models/song.model';

// Custom pipe: filters songs by genre, artist, or search term
@Pipe({ name: 'filterSongs', standalone: true, pure: false })
export class FilterSongsPipe implements PipeTransform {
  transform(songs: Song[], genre: string, search: string): Song[] {
    if (!songs) return [];
    return songs.filter(song => {
      const matchGenre  = !genre || genre === 'All' || song.genre === genre;
      const term        = search?.toLowerCase() ?? '';
      const matchSearch = !term
        || song.title.toLowerCase().includes(term)
        || song.artist.toLowerCase().includes(term)
        || song.album.toLowerCase().includes(term);
      return matchGenre && matchSearch;
    });
  }
}
