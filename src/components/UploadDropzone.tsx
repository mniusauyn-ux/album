import React, { useState } from 'react';
import { ImagePlus, Images, ArrowRight } from 'lucide-react';

interface UploadDropzoneProps {
  isProcessing: boolean;
  processingText: string;
  onFilesSelected: (files: FileList | File[]) => void;
  onLoadSample: () => void;
}

export const UploadDropzone: React.FC<UploadDropzoneProps> = ({
  isProcessing,
  processingText,
  onFilesSelected,
  onLoadSample,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(e.target.files);
      e.target.value = '';
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1040px] flex-col justify-center px-4 py-12 sm:px-8">
      <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Editorial lead & actions */}
        <div className="flex flex-col justify-center lg:col-span-5">
          <p className="text-xs font-medium tracking-wide text-[#6B6A65]">
            한 장에 한 페이지 · 제목과 설명 · PDF 소장
          </p>

          <h1
            className="mt-4 font-serif text-3xl font-semibold leading-tight tracking-tight text-[#141413] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            사진 여러 장을 올려 나만의 앨범을 엮어보세요
          </h1>

          <p className="mt-4 text-[15px] leading-relaxed text-[#575651]">
            올린 사진은 한 쪽에 한 장씩 차분히 배치됩니다. 각 사진마다 제목과
            이야기를 적어 넣고, 이전 · 다음 버튼으로 넘겨본 뒤 한 권의 PDF로
            저장할 수 있습니다.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#1D4ED8]">
              <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>사진 여러 장 올리기</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileInput}
                disabled={isProcessing}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={onLoadSample}
              disabled={isProcessing}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#141413] underline decoration-[#C9C6BC] underline-offset-4 transition-colors hover:decoration-[#141413] disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <span>샘플 사진으로 체험하기</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right: Gallery Dropzone */}
        <div className="lg:col-span-7">
          <label
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`group flex h-full min-h-[340px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center transition-colors sm:min-h-[400px] ${
              isDragging
                ? 'border-[#1D4ED8] bg-[#1D4ED8]/[0.04]'
                : 'border-[#CFCBC2] bg-white hover:border-[#8C8A82]'
            }`}
          >
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileInput}
              disabled={isProcessing}
              className="sr-only"
            />

            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#F7F6F3] text-[#141413] transition-transform duration-150 group-hover:scale-105">
              <Images className="h-6 w-6" aria-hidden="true" />
            </div>

            {isProcessing ? (
              <div className="mt-5">
                <p className="text-base font-medium text-[#141413]">
                  {processingText || '사진을 불러오는 중입니다...'}
                </p>
                <p className="mt-1 text-sm text-[#6B6A65]">
                  잠시만 기다려 주세요
                </p>
              </div>
            ) : (
              <div className="mt-5 max-w-sm">
                <p className="text-base font-medium text-[#141413]">
                  여기에 사진 파일을 끌어다 놓거나 클릭하세요
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#6B6A65]">
                  JPG, PNG, WebP 이미지를 한 번에 여러 장 선택할 수 있습니다.
                  업로드한 사진과 기록은 브라우저에 안전하게 보관됩니다.
                </p>
              </div>
            )}
          </label>
        </div>
      </div>
    </main>
  );
};
