import { useNavigate, useParams } from '@tanstack/react-router';
import { WORKS } from './data/profile';
import { Dialog } from './headless/dialog';
import { Chip } from './ui';

export function WorkDialog() {
  const { id } = useParams({ from: '/work/$id' });
  const navigate = useNavigate();
  const work = WORKS.find((w) => w.id === id);
  const close = () => void navigate({ to: '/', resetScroll: false });

  return (
    <Dialog
      label={work?.title ?? '찾을 수 없는 항목'}
      onClose={close}
      className="m-auto max-h-[85svh] w-[min(40rem,calc(100%-2rem))] overflow-auto rounded-3xl border border-line bg-panel p-6 text-fg backdrop:bg-black/80 md:p-8 starting:translate-y-6 starting:opacity-0 motion-safe:transition-all motion-safe:duration-300"
    >
      <h2 className="text-2xl font-extrabold">{work?.title ?? '찾을 수 없는 항목입니다.'}</h2>
      {work && <p className="mt-2 text-sm leading-relaxed text-lime">{work.summary}</p>}
      {work?.sections.map((s) => (
        <section key={s.heading} className="mt-5">
          <h3 className="text-sm font-bold">{s.heading}</h3>
          <p className="mt-1 text-sm leading-relaxed text-mute">{s.body}</p>
        </section>
      ))}
      <Chip onClick={close} className="mt-6">닫기</Chip>
    </Dialog>
  );
}
