import React from 'react';
import { Download } from 'lucide-react';
import type { ViewMode } from '../types/album';

interface TopBarProps {
  viewMode: ViewMode;
  pageCount: number;
  isExporting: boolean;
  onChangeView: (mode: ViewMode) => void;
  onTriggerUpload: () => void;
  onClearAlbum: () => void;
  onExportPdf: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  viewMode,
  pageCount,
  isExporting,
  onChangeView,
  onTriggerUpload,
  onClearAlbum,
  onExportPdf,
}) => {
  const hasPages = pageCount > 0;

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6E4DD] bg-[#F7F6F3]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onChangeView('single')}
          className="font-serif text-xl font-semibold tracking-tight text-[#141413] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] cursor-pointer"
        >
          Monograph
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="앨범 탐색"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onChangeView('single')}
            disabled={!hasPages}
            className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] ${
              viewMode === 'single' && hasPages
                ? 'text-[#141413] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#141413]'
                : 'text-[#6B6A65] hover:text-[#141413]'
            }`}
          >
            한 장씩 보기
          </button>

          <button
            type="button"
            onClick={() => onChangeView('grid')}
            disabled={!hasPages}
            className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] ${
              viewMode === 'grid' && hasPages
                ? 'text-[#141413] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#141413]'
                : 'text-[#6B6A65] hover:text-[#141413]'
            }`}
          >
            <span className="tabular-nums">
              전체 사진 {hasPages ? `(${pageCount})` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={onTriggerUpload}
            className="py-1 text-[#6B6A65] hover:text-[#141413] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
          >
            사진 추가
          </button>

          {hasPages && (
            <button
              type="button"
              onClick={onClearAlbum}
              className="py-1 text-[#6B6A65] hover:text-[#B91C1C] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
            >
              앨범 비우기
            </button>
          )}
        </nav>

        {/* Zone 3: Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onExportPdf}
            disabled={!hasPages || isExporting}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#141413] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2A2A28] disabled:cursor-not-allowed disabled:bg-[#D4D2CA] disabled:text-[#6B6A65] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isExporting ? 'PDF 생성 중...' : 'PDF로 저장'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
