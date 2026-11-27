import React, { useCallback, useEffect, useRef, useState } from 'react';
import { TopBar } from './components/TopBar';
import { UploadDropzone } from './components/UploadDropzone';
import { AlbumPageView } from './components/AlbumPageView';
import { AlbumGridView } from './components/AlbumGridView';
import type { AlbumPageItem, AlbumSettings, ViewMode } from './types/album';
import {
  clearAlbumStorage,
  DEFAULT_SETTINGS,
  loadAlbumState,
  readImageFile,
  saveAlbumState,
  stripFileExtension,
} from './utils/storage';
import { createSamplePages } from './utils/sampleAlbum';
import {
  exportAlbumToPdf,
  exportCurrentPageToPng,
  type ExportProgress,
} from './utils/pdfExport';

export default function App() {
  const [pages, setPages] = useState<AlbumPageItem[]>([]);
  const [settings, setSettings] = useState<AlbumSettings>(DEFAULT_SETTINGS);
  const [isHydrated, setIsHydrated] = useState(false);

  const [viewMode, setViewMode] = useState<ViewMode>('single');
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const [isProcessingUpload, setIsProcessingUpload] = useState(false);
  const [uploadStatusText, setUploadStatusText] = useState('');

  const [isExporting, setIsExporting] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [exportProgress, setExportProgress] = useState<ExportProgress | null>(null);

  const [statusMessage, setStatusMessage] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [windowDragging, setWindowDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragCounterRef = useRef(0);

  // Hydrate from IndexedDB on initial load
  useEffect(() => {
    let mounted = true;
    loadAlbumState().then((stored) => {
      if (!mounted) return;
      if (stored && Array.isArray(stored.pages) && stored.pages.length > 0) {
        setPages(stored.pages);
        setSettings({ ...DEFAULT_SETTINGS, ...stored.settings });
        setCurrentIndex(stored.settings?.includeCover ? -1 : 0);
      }
      setIsHydrated(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Persist to IndexedDB whenever pages or settings change after hydration
  useEffect(() => {
    if (!isHydrated) return;
    saveAlbumState({ pages, settings });
  }, [pages, settings, isHydrated]);

  // Auto-dismiss transient status message
  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 4500);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  // Keyboard navigation (Left/Right arrows) when not typing in fields
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (viewMode !== 'single' || pages.length === 0) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const minIndex = settings.includeCover ? -1 : 0;
      const maxIndex = settings.includeClosing ? pages.length : pages.length - 1;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIndex((prev) => Math.max(minIndex, prev - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, pages.length, settings.includeCover, settings.includeClosing]);

  const handleFilesSelected = useCallback(
    async (fileList: FileList | File[]) => {
      const incomingFiles = Array.from(fileList).filter((file) =>
        file.type.startsWith('image/')
      );

      if (incomingFiles.length === 0) {
        setStatusMessage({
          type: 'error',
          text: '이미지 파일(JPG, PNG, WebP 등)을 선택해 주세요.',
        });
        return;
      }

      setIsProcessingUpload(true);
      const createdPages: AlbumPageItem[] = [];
      const baseTime = Date.now();

      try {
        for (let i = 0; i < incomingFiles.length; i++) {
          const file = incomingFiles[i];
          setUploadStatusText(
            `${i + 1} / ${incomingFiles.length}번째 사진을 불러오는 중...`
          );
          const { imageDataUrl, width, height } = await readImageFile(file);
          createdPages.push({
            id: `photo-${baseTime}-${i}-${Math.random().toString(36).slice(2, 7)}`,
            imageDataUrl,
            fileName: file.name,
            title: stripFileExtension(file.name),
            description: '',
            width,
            height,
            createdAt: baseTime + i,
          });
        }

        const wasEmpty = pages.length === 0;
        const nextIndex = wasEmpty
          ? settings.includeCover
            ? -1
            : 0
          : pages.length;

        setPages((prev) => [...prev, ...createdPages]);
        setCurrentIndex(nextIndex);
        setViewMode('single');
        setStatusMessage({
          type: 'success',
          text: `${createdPages.length}장의 사진이 앨범에 추가되었습니다.`,
        });
      } catch (err) {
        setStatusMessage({
          type: 'error',
          text:
            err instanceof Error
              ? err.message
              : '사진을 불러오는 중 문제가 발생했습니다.',
        });
      } finally {
        setIsProcessingUpload(false);
        setUploadStatusText('');
      }
    },
    [pages.length, settings.includeCover]
  );

  // Global drag-and-drop support when album already has pages
  useEffect(() => {
    const onDragEnter = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      dragCounterRef.current += 1;
      if (pages.length > 0) {
        setWindowDragging(true);
      }
    };
    const onDragOver = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
    };
    const onDragLeave = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      dragCounterRef.current = Math.max(0, dragCounterRef.current - 1);
      if (dragCounterRef.current === 0) {
        setWindowDragging(false);
      }
    };
    const onDrop = (e: DragEvent) => {
      if (!e.dataTransfer?.files?.length) return;
      e.preventDefault();
      dragCounterRef.current = 0;
      setWindowDragging(false);
      if (pages.length > 0) {
        handleFilesSelected(e.dataTransfer.files);
      }
    };

    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [pages.length, handleFilesSelected]);

  const handleLoadSample = () => {
    const samples = createSamplePages();
    setPages(samples);
    setSettings((prev) => ({
      ...prev,
      albumTitle: '빛과 여백의 기록',
    }));
    setCurrentIndex(settings.includeCover ? -1 : 0);
    setViewMode('single');
  };

  const handleUpdatePage = (
    id: string,
    patch: Partial<Pick<AlbumPageItem, 'title' | 'description'>>
  ) => {
    setPages((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleDeletePage = (id: string) => {
    setPages((prev) => {
      const idx = prev.findIndex((p) => p.id === id);
      const next = prev.filter((p) => p.id !== id);
      const nextMax = settings.includeClosing ? next.length : next.length - 1;
      if (next.length === 0) {
        setCurrentIndex(0);
      } else if (currentIndex > nextMax) {
        setCurrentIndex(nextMax);
      } else if (idx !== -1 && idx < currentIndex) {
        setCurrentIndex(Math.max(0, currentIndex - 1));
      }
      return next;
    });
  };

  const handleMovePage = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= pages.length) return;

    setPages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });

    if (viewMode === 'single' && currentIndex === index) {
      setCurrentIndex(targetIndex);
    }
  };

  const handleUpdateSettings = (patch: Partial<AlbumSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleTriggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleConfirmClear = async () => {
    setPages([]);
    setSettings(DEFAULT_SETTINGS);
    setCurrentIndex(0);
    setViewMode('single');
    setConfirmClearOpen(false);
    await clearAlbumStorage();
  };

  const handleExportPdf = async () => {
    if (pages.length === 0 || isExporting) return;
    setIsExporting(true);
    setExportProgress({
      current: 0,
      total:
        pages.length +
        (settings.includeCover ? 1 : 0) +
        (settings.includeClosing ? 1 : 0),
      label: 'PDF 문서를 준비하고 있습니다...',
    });

    try {
      await exportAlbumToPdf(pages, settings, (progress) => {
        setExportProgress(progress);
      });
      setStatusMessage({
        type: 'success',
        text: 'PDF 파일이 저장되었습니다.',
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'PDF 생성 중 오류가 발생했습니다.',
      });
    } finally {
      setIsExporting(false);
      setExportProgress(null);
    }
  };

  const handleExportPng = async () => {
    if (pages.length === 0 || isExportingPng) return;
    setIsExportingPng(true);
    try {
      await exportCurrentPageToPng(pages, settings, currentIndex);
      setStatusMessage({
        type: 'success',
        text: '현재 페이지가 PNG 이미지로 저장되었습니다.',
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'PNG 저장 중 오류가 발생했습니다.',
      });
    } finally {
      setIsExportingPng(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F3] text-[#141413]">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFilesSelected(e.target.files);
            e.target.value = '';
          }
        }}
        className="sr-only"
      />

      <TopBar
        viewMode={viewMode}
        pageCount={pages.length}
        isExporting={isExporting}
        onChangeView={setViewMode}
        onTriggerUpload={handleTriggerUpload}
        onClearAlbum={() => setConfirmClearOpen(true)}
        onExportPdf={handleExportPdf}
      />

      {/* Transient feedback banner */}
      {statusMessage && (
        <div
          role="status"
          className="mx-auto mt-4 max-w-[920px] px-4 sm:px-8"
        >
          <div
            className={`flex items-center justify-between gap-4 rounded-lg border px-4 py-3 text-sm ${
              statusMessage.type === 'error'
                ? 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
                : 'border-[#E6E4DD] bg-white text-[#141413]'
            }`}
          >
            <span>{statusMessage.text}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-xs font-medium text-[#6B6A65] hover:text-[#141413] cursor-pointer"
            >
              닫기
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      {!isHydrated ? (
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#6B6A65]">
          앨범을 불러오는 중입니다...
        </div>
      ) : pages.length === 0 ? (
        <UploadDropzone
          isProcessing={isProcessingUpload}
          processingText={uploadStatusText}
          onFilesSelected={handleFilesSelected}
          onLoadSample={handleLoadSample}
        />
      ) : viewMode === 'single' ? (
        <AlbumPageView
          pages={pages}
          settings={settings}
          currentIndex={currentIndex}
          onSelectIndex={setCurrentIndex}
          onUpdatePage={handleUpdatePage}
          onDeletePage={handleDeletePage}
          onMovePage={handleMovePage}
          onUpdateSettings={handleUpdateSettings}
          onTriggerUpload={handleTriggerUpload}
          onOpenGrid={() => setViewMode('grid')}
          onExportPng={handleExportPng}
          isExportingPng={isExportingPng}
        />
      ) : (
        <AlbumGridView
          pages={pages}
          onOpenPage={(idx) => {
            setCurrentIndex(idx);
            setViewMode('single');
          }}
          onMovePage={handleMovePage}
          onDeletePage={handleDeletePage}
          onTriggerUpload={handleTriggerUpload}
        />
      )}

      {/* Window Drag & Drop Overlay when album is open */}
      {windowDragging && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/40 backdrop-blur-[2px]">
          <div className="rounded-2xl border border-dashed border-[#1D4ED8] bg-white px-10 py-8 text-center shadow-xl">
            <p className="font-serif text-xl font-semibold text-[#141413]">
              사진을 놓아 앨범에 추가하세요
            </p>
            <p className="mt-2 text-sm text-[#6B6A65]">
              현재 앨범의 뒷 페이지로 바로 추가됩니다
            </p>
          </div>
        </div>
      )}

      {/* Upload Processing Overlay (when adding to existing album) */}
      {isProcessingUpload && pages.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/35 backdrop-blur-[1px]">
          <div className="rounded-xl border border-[#E6E4DD] bg-white px-8 py-6 text-center shadow-lg">
            <p className="text-sm font-medium text-[#141413]">
              {uploadStatusText || '사진을 처리하고 있습니다...'}
            </p>
          </div>
        </div>
      )}

      {/* PDF Export Progress Modal */}
      {isExporting && exportProgress && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="PDF 저장 진행 상태"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/35 p-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-sm rounded-xl border border-[#E6E4DD] bg-white p-6 shadow-xl">
            <h2 className="font-serif text-lg font-semibold text-[#141413]">
              PDF 앨범 저장 중
            </h2>
            <p className="mt-2 text-sm text-[#575651]">{exportProgress.label}</p>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEAE4]">
              <div
                className="h-full bg-[#1D4ED8] transition-all duration-200"
                style={{
                  width: `${
                    exportProgress.total > 0
                      ? Math.round(
                          (exportProgress.current / exportProgress.total) * 100
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
            <p className="mt-2 text-right text-xs text-[#8C8A82] tabular-nums">
              {exportProgress.current} / {exportProgress.total}
            </p>
          </div>
        </div>
      )}

      {/* Confirm Clear Album Modal */}
      {confirmClearOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/40 p-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-sm rounded-xl border border-[#E6E4DD] bg-white p-6 shadow-xl">
            <h2
              id="clear-modal-title"
              className="font-serif text-lg font-semibold text-[#141413]"
            >
              앨범을 비우시겠습니까?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#575651]">
              현재 등록된 {pages.length}장의 사진과 제목, 설명이 모두
              삭제됩니다.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="min-h-[40px] rounded-lg border border-[#D4D2CA] bg-white px-4 py-2 text-sm font-medium text-[#141413] hover:bg-[#FAF9F6] cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="min-h-[40px] rounded-lg bg-[#B91C1C] px-4 py-2 text-sm font-medium text-white hover:bg-[#991B1B] cursor-pointer"
              >
                비우기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
