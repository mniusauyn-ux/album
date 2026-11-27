import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Trash2,
  Plus,
  ArrowLeft,
  ArrowRight,
  Image as ImageIcon,
  ImageDown,
} from 'lucide-react';
import type { AlbumPageItem, AlbumSettings } from '../types/album';
import {
  ALBUM_FONT_LIST,
  ALBUM_FONTS,
  ALBUM_THEME_LIST,
  ALBUM_THEMES,
} from '../utils/albumThemes';

interface AlbumPageViewProps {
  pages: AlbumPageItem[];
  settings: AlbumSettings;
  currentIndex: number; // -1 represents optional Cover Page when includeCover is true
  onSelectIndex: (index: number) => void;
  onUpdatePage: (
    id: string,
    patch: Partial<Pick<AlbumPageItem, 'title' | 'description'>>
  ) => void;
  onDeletePage: (id: string) => void;
  onMovePage: (index: number, direction: -1 | 1) => void;
  onUpdateSettings: (patch: Partial<AlbumSettings>) => void;
  onTriggerUpload: () => void;
  onOpenGrid: () => void;
  onExportPng: () => void;
  isExportingPng: boolean;
}

export const AlbumPageView: React.FC<AlbumPageViewProps> = ({
  pages,
  settings,
  currentIndex,
  onSelectIndex,
  onUpdatePage,
  onDeletePage,
  onMovePage,
  onUpdateSettings,
  onTriggerUpload,
  onOpenGrid,
  onExportPng,
  isExportingPng,
}) => {
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const minIndex = settings.includeCover ? -1 : 0;
  const maxIndex = settings.includeClosing ? pages.length : pages.length - 1;
  const safeIndex = Math.max(minIndex, Math.min(maxIndex, currentIndex));

  const isCover = settings.includeCover && safeIndex === -1;
  const isClosing = settings.includeClosing && safeIndex === pages.length;
  const currentPage = !isCover && !isClosing ? pages[safeIndex] : null;

  const canGoPrev = safeIndex > minIndex;
  const canGoNext = safeIndex < maxIndex;

  const handlePrev = () => {
    if (canGoPrev) onSelectIndex(safeIndex - 1);
  };

  const handleNext = () => {
    if (canGoNext) onSelectIndex(safeIndex + 1);
  };

  const isLandscape = settings.orientation === 'landscape';
  const theme = ALBUM_THEMES[settings.theme ?? 'white'];
  const font = ALBUM_FONTS[settings.font ?? 'gothic'];
  const isHandwriting = font.id === 'handwriting';

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-8 sm:py-8">
      {/* Workspace Settings Strip */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E4DD] pb-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <label htmlFor="album-title-input" className="sr-only">
            앨범 제목
          </label>
          <input
            id="album-title-input"
            type="text"
            value={settings.albumTitle}
            onChange={(e) => onUpdateSettings({ albumTitle: e.target.value })}
            placeholder="앨범 제목 입력"
            className="w-full max-w-xs border-b border-transparent bg-transparent py-1 font-serif text-lg font-semibold text-[#141413] placeholder:text-[#A3A198] hover:border-[#D4D2CA] focus:border-[#1D4ED8] focus:outline-none"
          />
          <span className="hidden sm:inline text-xs text-[#6B6A65] tabular-nums whitespace-nowrap shrink-0">
            · 총 {pages.length}장
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Paper Orientation */}
          <div
            role="group"
            aria-label="페이지 방향"
            className="flex items-center gap-1 rounded-lg bg-[#ECEAE4] p-1"
          >
            <button
              type="button"
              onClick={() => onUpdateSettings({ orientation: 'landscape' })}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                settings.orientation === 'landscape'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#6B6A65] hover:text-[#141413]'
              }`}
            >
              A4 가로
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ orientation: 'portrait' })}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                settings.orientation === 'portrait'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#6B6A65] hover:text-[#141413]'
              }`}
            >
              A4 세로
            </button>
          </div>

          {/* Photo Fit */}
          <div
            role="group"
            aria-label="사진 맞춤 방식"
            className="flex items-center gap-1 rounded-lg bg-[#ECEAE4] p-1"
          >
            <button
              type="button"
              onClick={() => onUpdateSettings({ photoFit: 'contain' })}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                settings.photoFit === 'contain'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#6B6A65] hover:text-[#141413]'
              }`}
            >
              원본 비율
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ photoFit: 'cover' })}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                settings.photoFit === 'cover'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#6B6A65] hover:text-[#141413]'
              }`}
            >
              프레임 채우기
            </button>
          </div>

          {/* Cover Toggle */}
          <button
            type="button"
            onClick={() => {
              const nextCover = !settings.includeCover;
              onUpdateSettings({ includeCover: nextCover });
              if (nextCover) {
                onSelectIndex(-1);
              } else if (currentIndex === -1) {
                onSelectIndex(0);
              }
            }}
            aria-pressed={settings.includeCover}
            className={`min-h-[34px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
              settings.includeCover
                ? 'border-[#141413] bg-[#141413] text-white'
                : 'border-[#D4D2CA] bg-white text-[#575651] hover:border-[#8C8A82] hover:text-[#141413]'
            }`}
          >
            {settings.includeCover ? '표지 포함됨' : '표지 추가'}
          </button>

          {/* Closing Page Toggle */}
          <button
            type="button"
            onClick={() => {
              const nextClosing = !settings.includeClosing;
              onUpdateSettings({ includeClosing: nextClosing });
              if (nextClosing) {
                onSelectIndex(pages.length);
              } else if (currentIndex >= pages.length) {
                onSelectIndex(Math.max(0, pages.length - 1));
              }
            }}
            aria-pressed={settings.includeClosing}
            className={`min-h-[34px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
              settings.includeClosing
                ? 'border-[#141413] bg-[#141413] text-white'
                : 'border-[#D4D2CA] bg-white text-[#575651] hover:border-[#8C8A82] hover:text-[#141413]'
            }`}
          >
            {settings.includeClosing ? '마무리 포함됨' : '마무리 추가'}
          </button>

          {/* Album Color Mood */}
          <div
            role="group"
            aria-label="앨범 색 분위기"
            className="flex items-center gap-1 rounded-lg bg-[#ECEAE4] p-1"
          >
            {ALBUM_THEME_LIST.map((item) => {
              const active = (settings.theme ?? 'white') === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: item.id })}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                    active
                      ? 'bg-white text-[#141413] shadow-xs'
                      : 'text-[#6B6A65] hover:text-[#141413]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 rounded-[3px] border border-black/15"
                    style={{ backgroundColor: item.swatchHex }}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Album Font Selector */}
          <div
            role="group"
            aria-label="앨범 글꼴"
            className="flex items-center gap-1 rounded-lg bg-[#ECEAE4] p-1"
          >
            {ALBUM_FONT_LIST.map((item) => {
              const active = (settings.font ?? 'gothic') === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUpdateSettings({ font: item.id })}
                  aria-pressed={active}
                  style={{ fontFamily: item.cssFamily }}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                    active
                      ? 'bg-white text-[#141413] shadow-xs'
                      : 'text-[#6B6A65] hover:text-[#141413]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Current Page PNG Export */}
          <button
            type="button"
            onClick={onExportPng}
            disabled={isExportingPng}
            title="현재 보고 있는 쪽을 PNG 이미지로 저장"
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#D4D2CA] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] transition-colors hover:border-[#8C8A82] hover:bg-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
          >
            <ImageDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{isExportingPng ? 'PNG 저장 중...' : 'PNG로 저장'}</span>
          </button>

          {/* Mobile quick action to view grid */}
          <button
            type="button"
            onClick={onOpenGrid}
            className="md:hidden min-h-[34px] rounded-lg border border-[#D4D2CA] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] whitespace-nowrap shrink-0 cursor-pointer"
          >
            전체 사진
          </button>
        </div>
      </div>

      {/* Single Album Page Sheet */}
      <div className="flex flex-col items-center">
        <article
          style={{
            backgroundColor: theme.sheetBg,
            borderColor: theme.sheetBorder,
          }}
          className={`w-full rounded-sm border album-sheet-shadow transition-colors duration-200 ${
            isLandscape ? 'max-w-[920px]' : 'max-w-[580px]'
          }`}
        >
          {isCover ? (
            /* Optional Cover Page */
            <div
              className={`flex flex-col items-center justify-center p-8 sm:p-14 ${
                isLandscape ? 'aspect-[297/210]' : 'aspect-[210/297]'
              }`}
            >
              <div
                style={{ borderColor: theme.innerBorder }}
                className="flex h-full w-full flex-col items-center justify-center border px-6 text-center transition-colors duration-200"
              >
                <input
                  type="text"
                  value={settings.albumTitle}
                  onChange={(e) =>
                    onUpdateSettings({ albumTitle: e.target.value })
                  }
                  placeholder="앨범 제목을 입력하세요"
                  aria-label="표지 앨범 제목"
                  style={{ color: theme.titleText, fontFamily: font.cssFamily }}
                  className={`w-full max-w-lg border-b border-transparent bg-transparent text-center font-bold tracking-tight focus:outline-none ${
                    isHandwriting ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl'
                  } ${theme.placeholderClass} ${theme.inputHoverBorderClass} ${theme.inputFocusBorderClass}`}
                />

                <div
                  style={{ backgroundColor: theme.pdfAccentLine }}
                  className="my-6 h-px w-16 transition-colors duration-200"
                  aria-hidden="true"
                />

                <input
                  type="text"
                  value={settings.albumSubtitle}
                  onChange={(e) =>
                    onUpdateSettings({ albumSubtitle: e.target.value })
                  }
                  placeholder="부제 또는 날짜를 입력하세요"
                  aria-label="표지 부제 또는 날짜"
                  style={{ color: theme.bodyText, fontFamily: font.cssFamily }}
                  className={`w-full max-w-md border-b border-transparent bg-transparent text-center focus:outline-none ${
                    isHandwriting ? 'text-base sm:text-lg' : 'text-sm sm:text-base'
                  } ${theme.placeholderClass} ${theme.inputHoverBorderClass} ${theme.inputFocusBorderClass}`}
                />

                <p
                  style={{ color: theme.mutedText, fontFamily: font.cssFamily }}
                  className="mt-4 text-xs tabular-nums transition-colors duration-200"
                >
                  사진 {pages.length}장 수록
                </p>
              </div>
            </div>
          ) : isClosing ? (
            /* Optional Closing / Epilogue Page */
            <div
              className={`flex flex-col items-center justify-center p-8 sm:p-14 ${
                isLandscape ? 'aspect-[297/210]' : 'aspect-[210/297]'
              }`}
            >
              <div
                style={{ borderColor: theme.innerBorder }}
                className="relative flex h-full w-full flex-col items-center justify-center border px-6 py-10 text-center transition-colors duration-200 sm:px-12"
              >
                <label htmlFor="closing-title-input" className="sr-only">
                  마무리 페이지 제목
                </label>
                <input
                  id="closing-title-input"
                  type="text"
                  value={settings.closingTitle}
                  onChange={(e) =>
                    onUpdateSettings({ closingTitle: e.target.value })
                  }
                  placeholder="마무리 제목을 입력하세요"
                  style={{ color: theme.titleText, fontFamily: font.cssFamily }}
                  className={`w-full max-w-lg border-b border-transparent bg-transparent text-center font-bold tracking-tight focus:outline-none ${
                    isHandwriting ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
                  } ${theme.placeholderClass} ${theme.inputHoverBorderClass} ${theme.inputFocusBorderClass}`}
                />

                <div
                  style={{ backgroundColor: theme.pdfAccentLine }}
                  className="my-5 h-px w-14 transition-colors duration-200"
                  aria-hidden="true"
                />

                <label htmlFor="closing-message-input" className="sr-only">
                  마무리 문구
                </label>
                <textarea
                  id="closing-message-input"
                  rows={isLandscape ? 4 : 6}
                  value={settings.closingMessage}
                  onChange={(e) =>
                    onUpdateSettings({ closingMessage: e.target.value })
                  }
                  placeholder="마지막 쪽에 남길 마무리 문구나 인사를 적어보세요"
                  style={{ color: theme.bodyText, fontFamily: font.cssFamily }}
                  className={`w-full max-w-xl resize-none border-b border-transparent bg-transparent text-center leading-relaxed focus:outline-none ${
                    isHandwriting ? 'text-base sm:text-lg' : 'text-sm sm:text-base'
                  } ${theme.placeholderClass} ${theme.inputHoverBorderClass} ${theme.inputFocusBorderClass}`}
                />

                {settings.albumTitle.trim() && (
                  <p
                    style={{ color: theme.mutedText, fontFamily: font.cssFamily }}
                    className="mt-6 text-xs transition-colors duration-200"
                  >
                    {settings.albumTitle}
                  </p>
                )}
              </div>
            </div>
          ) : currentPage ? (
            /* Single Photo Page (1 Photo Per Page) */
            <div className="flex flex-col p-6 sm:p-10 md:p-12">
              {/* Photographic Frame */}
              <div
                style={{ backgroundColor: theme.matBg }}
                className={`relative w-full overflow-hidden transition-colors duration-200 ${
                  isLandscape ? 'aspect-[16/10]' : 'aspect-[4/4.4]'
                }`}
              >
                {brokenImages[currentPage.id] ? (
                  <div
                    style={{ color: theme.mutedText }}
                    className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center"
                  >
                    <ImageIcon className="h-8 w-8 opacity-50" aria-hidden="true" />
                    <span className="text-sm font-medium">
                      {currentPage.title || currentPage.fileName}
                    </span>
                  </div>
                ) : (
                  <img
                    src={currentPage.imageDataUrl}
                    alt={currentPage.title || currentPage.fileName}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenImages((prev) => ({
                        ...prev,
                        [currentPage.id]: true,
                      }))
                    }
                    className={`h-full w-full ${
                      settings.photoFit === 'cover'
                        ? 'object-cover'
                        : 'object-contain'
                    }`}
                  />
                )}
              </div>

              {/* Editable Title & Description */}
              <div className="mt-6 flex flex-col gap-2">
                <label
                  htmlFor={`title-${currentPage.id}`}
                  className="sr-only"
                >
                  사진 제목
                </label>
                <input
                  id={`title-${currentPage.id}`}
                  type="text"
                  value={currentPage.title}
                  onChange={(e) =>
                    onUpdatePage(currentPage.id, { title: e.target.value })
                  }
                  placeholder="사진의 제목을 입력하세요"
                  style={{ color: theme.titleText, fontFamily: font.cssFamily }}
                  className={`w-full border-b border-transparent bg-transparent py-1 font-bold transition-colors focus:outline-none ${
                    isHandwriting ? 'text-2xl sm:text-[28px]' : 'text-xl sm:text-2xl'
                  } ${theme.placeholderClass} ${theme.inputHoverBorderClass} ${theme.inputFocusBorderClass}`}
                />

                <label
                  htmlFor={`desc-${currentPage.id}`}
                  className="sr-only"
                >
                  사진 설명
                </label>
                <textarea
                  id={`desc-${currentPage.id}`}
                  rows={2}
                  value={currentPage.description}
                  onChange={(e) =>
                    onUpdatePage(currentPage.id, {
                      description: e.target.value,
                    })
                  }
                  placeholder="이 사진에 담긴 이야기나 설명을 적어보세요"
                  style={{ color: theme.bodyText, fontFamily: font.cssFamily }}
                  className={`w-full resize-none border-b border-transparent bg-transparent py-1 leading-relaxed transition-colors focus:outline-none ${
                    isHandwriting ? 'text-base sm:text-lg' : 'text-sm sm:text-[15px]'
                  } ${theme.placeholderClass} ${theme.inputHoverBorderClass} ${theme.inputFocusBorderClass}`}
                />
              </div>

              {/* Sheet Footer: Order controls & Page Index */}
              <div
                style={{ borderColor: theme.divider, color: theme.mutedText }}
                className="mt-5 flex items-center justify-between gap-4 border-t pt-4 text-xs transition-colors duration-200"
              >
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onMovePage(safeIndex, -1)}
                    disabled={safeIndex === 0}
                    title="앞 페이지로 이동"
                    className={`inline-flex items-center gap-1 py-1 disabled:cursor-not-allowed disabled:opacity-35 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${theme.actionTextClass} ${theme.actionHoverClass}`}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>앞으로</span>
                  </button>

                  <span aria-hidden="true" className="opacity-45">
                    ·
                  </span>

                  <button
                    type="button"
                    onClick={() => onMovePage(safeIndex, 1)}
                    disabled={safeIndex === pages.length - 1}
                    title="뒤 페이지로 이동"
                    className={`inline-flex items-center gap-1 py-1 disabled:cursor-not-allowed disabled:opacity-35 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${theme.actionTextClass} ${theme.actionHoverClass}`}
                  >
                    <span>뒤로</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <span aria-hidden="true" className="opacity-45">
                    ·
                  </span>

                  <button
                    type="button"
                    onClick={() => onDeletePage(currentPage.id)}
                    className={`inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${theme.actionTextClass} ${theme.deleteHoverClass}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>삭제</span>
                  </button>
                </div>

                <span
                  style={{ color: theme.mutedText }}
                  className="font-medium tracking-wide tabular-nums whitespace-nowrap shrink-0"
                >
                  {String(safeIndex + 1).padStart(2, '0')} /{' '}
                  {String(pages.length).padStart(2, '0')}
                </span>
              </div>
            </div>
          ) : null}
        </article>

        {/* Previous / Next Navigation Controls */}
        <div className="mt-6 flex w-full max-w-[920px] items-center justify-between gap-4">
          <button
            type="button"
            onClick={handlePrev}
            disabled={!canGoPrev}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D4D2CA] bg-white px-5 py-2.5 text-sm font-medium text-[#141413] transition-colors hover:border-[#8C8A82] hover:bg-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>이전</span>
          </button>

          <div className="text-center text-sm text-[#575651] tabular-nums whitespace-nowrap">
            {isCover ? (
              <span>표지 · 총 {pages.length}쪽</span>
            ) : isClosing ? (
              <span>마무리 · 총 {pages.length}쪽</span>
            ) : (
              <span>
                {safeIndex + 1} / {pages.length} 쪽
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleNext}
            disabled={!canGoNext}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D4D2CA] bg-white px-5 py-2.5 text-sm font-medium text-[#141413] transition-colors hover:border-[#8C8A82] hover:bg-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <span>다음</span>
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        {/* Thumbnail Filmstrip */}
        <section
          aria-label="페이지 목록"
          className="mt-8 w-full max-w-[920px] border-t border-[#E6E4DD] pt-5"
        >
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {settings.includeCover && (
              <button
                type="button"
                onClick={() => onSelectIndex(-1)}
                className={`flex h-20 w-24 shrink-0 flex-col items-center justify-center rounded-md border text-xs font-medium transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                  isCover
                    ? 'border-[#1D4ED8] bg-white text-[#141413] ring-1 ring-[#1D4ED8]'
                    : 'border-[#E6E4DD] bg-white text-[#6B6A65] hover:border-[#8C8A82]'
                }`}
              >
                <span className="font-serif text-sm">표지</span>
              </button>
            )}

            {pages.map((page, idx) => {
              const isActive = !isCover && !isClosing && idx === safeIndex;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  aria-label={`${idx + 1}쪽: ${page.title || '제목 없음'}`}
                  className={`group relative h-20 w-24 shrink-0 overflow-hidden rounded-md border bg-white transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                    isActive
                      ? 'border-[#1D4ED8] ring-1 ring-[#1D4ED8]'
                      : 'border-[#E6E4DD] opacity-80 hover:border-[#8C8A82] hover:opacity-100'
                  }`}
                >
                  <img
                    src={page.imageDataUrl}
                    alt={page.title || page.fileName}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute right-1 bottom-1 rounded bg-[#141413]/75 px-1.5 py-0.5 text-[10px] font-medium text-white tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </button>
              );
            })}

            {settings.includeClosing && (
              <button
                type="button"
                onClick={() => onSelectIndex(pages.length)}
                className={`flex h-20 w-24 shrink-0 flex-col items-center justify-center rounded-md border text-xs font-medium transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                  isClosing
                    ? 'border-[#1D4ED8] bg-white text-[#141413] ring-1 ring-[#1D4ED8]'
                    : 'border-[#E6E4DD] bg-white text-[#6B6A65] hover:border-[#8C8A82]'
                }`}
              >
                <span className="font-serif text-sm">마무리</span>
              </button>
            )}

            <button
              type="button"
              onClick={onTriggerUpload}
              className="flex h-20 w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-md border border-dashed border-[#CFCBC2] bg-transparent text-xs font-medium text-[#6B6A65] transition-colors hover:border-[#8C8A82] hover:text-[#141413] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span className="whitespace-nowrap">사진 추가</span>
            </button>
          </div>
        </section>
      </div>
    </main>
  );
};
