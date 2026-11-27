import React from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react';
import type { AlbumPageItem } from '../types/album';

interface AlbumGridViewProps {
  pages: AlbumPageItem[];
  onOpenPage: (index: number) => void;
  onMovePage: (index: number, direction: -1 | 1) => void;
  onDeletePage: (id: string) => void;
  onTriggerUpload: () => void;
}

export const AlbumGridView: React.FC<AlbumGridViewProps> = ({
  pages,
  onOpenPage,
  onMovePage,
  onDeletePage,
  onTriggerUpload,
}) => {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#E6E4DD] pb-5">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#141413] sm:text-3xl">
            전체 사진 목록
          </h1>
          <p className="mt-1.5 text-sm text-[#6B6A65]">
            사진을 클릭하면 해당 페이지로 이동하여 제목과 설명을 편집할 수
            있습니다.
          </p>
        </div>

        <button
          type="button"
          onClick={onTriggerUpload}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#D4D2CA] bg-white px-4 py-2 text-sm font-medium text-[#141413] transition-colors hover:border-[#8C8A82] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>사진 추가</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {pages.map((page, idx) => (
          <article
            key={page.id}
            className="flex flex-col overflow-hidden rounded-lg border border-[#E6E4DD] bg-white transition-shadow hover:shadow-md"
          >
            <button
              type="button"
              onClick={() => onOpenPage(idx)}
              className="group relative aspect-[4/3] w-full overflow-hidden bg-[#F7F6F3] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1D4ED8]"
            >
              <img
                src={page.imageDataUrl}
                alt={page.title || page.fileName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </button>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#8C8A82] tabular-nums">
                  <span>{String(idx + 1).padStart(2, '0')}쪽</span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenPage(idx)}
                  className="mt-1.5 block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
                >
                  <h2 className="truncate font-serif text-lg font-semibold text-[#141413]">
                    {page.title.trim() || '제목 없음'}
                  </h2>
                </button>

                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#575651]">
                  {page.description.trim() || '아직 설명이 작성되지 않았습니다.'}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#F0EEE8] pt-3 text-xs text-[#6B6A65]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onMovePage(idx, -1)}
                    disabled={idx === 0}
                    aria-label="앞으로 이동"
                    className="inline-flex min-h-[32px] items-center gap-1 rounded px-2 hover:bg-[#F7F6F3] hover:text-[#141413] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>앞으로</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onMovePage(idx, 1)}
                    disabled={idx === pages.length - 1}
                    aria-label="뒤로 이동"
                    className="inline-flex min-h-[32px] items-center gap-1 rounded px-2 hover:bg-[#F7F6F3] hover:text-[#141413] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span>뒤로</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onDeletePage(page.id)}
                  aria-label="사진 삭제"
                  className="inline-flex min-h-[32px] items-center gap-1 rounded px-2 text-[#6B6A65] hover:bg-[#FEF2F2] hover:text-[#B91C1C] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>삭제</span>
                </button>
              </div>
            </div>
          </article>
        ))}

        <button
          type="button"
          onClick={onTriggerUpload}
          className="flex min-h-[280px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#CFCBC2] bg-transparent p-6 text-center text-sm font-medium text-[#6B6A65] transition-colors hover:border-[#8C8A82] hover:bg-white/60 hover:text-[#141413] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
        >
          <Plus className="h-6 w-6" aria-hidden="true" />
          <span>사진 여러 장 추가하기</span>
        </button>
      </div>
    </main>
  );
};
