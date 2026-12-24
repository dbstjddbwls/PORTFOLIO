// V-Hub "자세히 보기" 팝업. 주소의 id로 works.json에서 내용을 찾습니다
import { useNavigate, useParams } from '@tanstack/react-router';
import vhub from './content/vhub.json';
import works from './content/works.json';
import { Dialog } from './headless/dialog';
import { Chip } from './ui';

export function WorkDialog() {
  const { id } = useParams({ from: '/work/$id' });
  const navigate = useNavigate();
  const work = works.find((w) => w.id === id);
  // 닫으면 "/"로 이동. resetScroll: false라 보던 위치가 유지됩니다
  const close = () => void navigate({ to: '/', resetScroll: false });

  return (
    <Dialog
      label={work?.title ?? vhub.dialog.notFound}
      onClose={close}
      className="m-auto max-h-[85svh] w-[min(40rem,calc(100%-2rem))] overflow-auto rounded-3xl border border-line bg-panel p-6 text-fg backdrop:bg-black/80 md:p-8 starting:translate-y-6 starting:opacity-0 motion-safe:transition-all motion-safe:duration-300"
    >
      <h2 className="text-2xl font-extrabold">{work?.title ?? vhub.dialog.notFound}</h2>
      {work && <p className="mt-2 text-sm leading-relaxed text-lime">{work.summary}</p>}
      {work?.sections.map((s) => (
        <section key={s.heading} className="mt-5">
          <h3 className="text-sm font-bold">{s.heading}</h3>
          <p className="mt-1 text-sm leading-relaxed text-mute">{s.body}</p>
        </section>
      ))}
      <Chip onClick={close} className="mt-6">{vhub.dialog.close}</Chip>
    </Dialog>
  );
}
