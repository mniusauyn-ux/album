import type { AlbumFont, AlbumTheme } from '../types/album';

export interface AlbumThemePalette {
  id: AlbumTheme;
  label: string;
  swatchHex: string;
  sheetBg: string;
  sheetBorder: string;
  innerBorder: string;
  matBg: string;
  titleText: string;
  bodyText: string;
  mutedText: string;
  divider: string;
  pdfAccentLine: string;
  actionTextClass: string;
  actionHoverClass: string;
  deleteHoverClass: string;
  placeholderClass: string;
  inputHoverBorderClass: string;
  inputFocusBorderClass: string;
}

export const ALBUM_THEMES: Record<AlbumTheme, AlbumThemePalette> = {
  white: {
    id: 'white',
    label: '흰색(깔끔)',
    swatchHex: '#FFFFFF',
    sheetBg: '#FFFFFF',
    sheetBorder: '#E6E4DD',
    innerBorder: '#ECEAE4',
    matBg: '#F7F6F3',
    titleText: '#141413',
    bodyText: '#575651',
    mutedText: '#8C8A82',
    divider: '#F0EEE8',
    pdfAccentLine: '#C9C6BC',
    actionTextClass: 'text-[#6B6A65]',
    actionHoverClass: 'hover:text-[#141413]',
    deleteHoverClass: 'hover:text-[#B91C1C]',
    placeholderClass: 'placeholder:text-[#B5B2A8]',
    inputHoverBorderClass: 'hover:border-[#E6E4DD]',
    inputFocusBorderClass: 'focus:border-[#1D4ED8]',
  },
  beige: {
    id: 'beige',
    label: '베이지(따뜻한 종이)',
    swatchHex: '#F5EFE4',
    sheetBg: '#F5EFE4',
    sheetBorder: '#E3DACB',
    innerBorder: '#E6DDD0',
    matBg: '#EBE3D4',
    titleText: '#2B251E',
    bodyText: '#5C5245',
    mutedText: '#7E7262',
    divider: '#DFD5C5',
    pdfAccentLine: '#C4B8A5',
    actionTextClass: 'text-[#6B5F50]',
    actionHoverClass: 'hover:text-[#2B251E]',
    deleteHoverClass: 'hover:text-[#B91C1C]',
    placeholderClass: 'placeholder:text-[#A89C8B]',
    inputHoverBorderClass: 'hover:border-[#D9CEBC]',
    inputFocusBorderClass: 'focus:border-[#1D4ED8]',
  },
  navy: {
    id: 'navy',
    label: '네이비(차분함)',
    swatchHex: '#162235',
    sheetBg: '#162235',
    sheetBorder: '#253652',
    innerBorder: '#273954',
    matBg: '#0F1826',
    titleText: '#F4F6FA',
    bodyText: '#C4CEDE',
    mutedText: '#8E9DB5',
    divider: '#273954',
    pdfAccentLine: '#3D5273',
    actionTextClass: 'text-[#9BAAC2]',
    actionHoverClass: 'hover:text-[#F4F6FA]',
    deleteHoverClass: 'hover:text-[#FCA5A5]',
    placeholderClass: 'placeholder:text-[#6F809B]',
    inputHoverBorderClass: 'hover:border-[#34496A]',
    inputFocusBorderClass: 'focus:border-[#60A5FA]',
  },
};

export const ALBUM_THEME_LIST: AlbumThemePalette[] = [
  ALBUM_THEMES.white,
  ALBUM_THEMES.beige,
  ALBUM_THEMES.navy,
];

export interface AlbumFontConfig {
  id: AlbumFont;
  label: string;
  cssFamily: string;
  canvasStack: string;
  preloadFontNames: string[];
  titleScale: number;
  bodyScale: number;
}

export const ALBUM_FONTS: Record<AlbumFont, AlbumFontConfig> = {
  gothic: {
    id: 'gothic',
    label: '고딕',
    cssFamily: '"Plus Jakarta Sans", "Noto Sans KR", sans-serif',
    canvasStack: '"Plus Jakarta Sans", "Noto Sans KR", sans-serif',
    preloadFontNames: ['Plus Jakarta Sans', 'Noto Sans KR'],
    titleScale: 1,
    bodyScale: 1,
  },
  myeongjo: {
    id: 'myeongjo',
    label: '명조',
    cssFamily: '"Playfair Display", "Gowun Batang", Georgia, serif',
    canvasStack: '"Playfair Display", "Gowun Batang", Georgia, serif',
    preloadFontNames: ['Playfair Display', 'Gowun Batang'],
    titleScale: 1,
    bodyScale: 1,
  },
  handwriting: {
    id: 'handwriting',
    label: '손글씨',
    cssFamily: '"Gaegu", "Noto Sans KR", cursive',
    canvasStack: '"Gaegu", "Noto Sans KR", cursive',
    preloadFontNames: ['Gaegu'],
    titleScale: 1.15,
    bodyScale: 1.18,
  },
};

export const ALBUM_FONT_LIST: AlbumFontConfig[] = [
  ALBUM_FONTS.gothic,
  ALBUM_FONTS.myeongjo,
  ALBUM_FONTS.handwriting,
];
