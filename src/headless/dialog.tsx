import { useEffect, useRef, type ReactNode } from 'react';

/** 네이티브 <dialog> 기반 headless 다이얼로그. 포커스 가두기와 Esc는 브라우저가 처리합니다. */
export function Dialog({ onClose, children, className, label }: {
  onClose: () => void;
  children: ReactNode;
  className?: string;
  label: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  // 열릴 때 showModal, 사라질 때 close
  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    const root = document.documentElement;
    root.style.overflow = 'hidden'; // 뒤 화면의 스크롤 위치를 유지한 채 잠급니다
    return () => {
      root.style.overflow = '';
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={className}
      // Esc 키나 바깥(배경) 클릭으로 닫기
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {children}
    </dialog>
  );
}
