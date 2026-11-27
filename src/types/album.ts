export type PageOrientation = 'landscape' | 'portrait';
export type PhotoFit = 'contain' | 'cover';
export type ViewMode = 'single' | 'grid';
export type AlbumTheme = 'white' | 'beige' | 'navy';
export type AlbumFont = 'gothic' | 'myeongjo' | 'handwriting';

export interface AlbumPageItem {
  id: string;
  imageDataUrl: string;
  fileName: string;
  title: string;
  description: string;
  width: number;
  height: number;
  createdAt: number;
}

export interface AlbumSettings {
  albumTitle: string;
  albumSubtitle: string;
  orientation: PageOrientation;
  includeCover: boolean;
  includeClosing: boolean;
  closingTitle: string;
  closingMessage: string;
  photoFit: PhotoFit;
  theme: AlbumTheme;
  font: AlbumFont;
}

export interface StoredAlbumState {
  pages: AlbumPageItem[];
  settings: AlbumSettings;
}
