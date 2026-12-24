import { useState } from 'react';
import { PROFILE } from '../data/profile';
import { useStage } from '../headless/stage';
import { Container, LinkButton } from '../ui';

export function Contact() {
  const stage = useStage();
  const [copied, setCopied] = useState(false);

  return (
    <Container className="text-center">
      <p className="reveal text-xs font-bold tracking-[0.3em] text-lime uppercase">Contact</p>
      <h2 className="reveal mt-4 text-4xl leading-tight font-extrabold md:text-7xl" style={{ '--d': 0.1 } as React.CSSProperties}>
        함께 일할 팀을
        <br />
        <span className="text-lime">찾고 있습니다.</span>
      </h2>
      <div className="reveal mt-8 flex flex-wrap justify-center gap-3" style={{ '--d': 0.2 } as React.CSSProperties}>
        <LinkButton primary href={`mailto:${PROFILE.email}`}>이메일 보내기</LinkButton>
        <LinkButton href={PROFILE.github}>GitHub</LinkButton>
        <LinkButton href={PROFILE.vhub}>V-Hub</LinkButton>
        <LinkButton href={PROFILE.league}>League of Traders</LinkButton>
      </div>
      <button
        type="button"
        className="mt-6 text-sm text-mute underline-offset-4 hover:text-lime hover:underline"
        onClick={() => navigator.clipboard.writeText(PROFILE.email).then(() => setCopied(true))}
      >
        {PROFILE.email} {copied ? '· 복사했습니다' : '· 눌러서 복사하기'}
      </button>
      <button type="button" onClick={() => stage.goTo('home')} className="mx-auto mt-12 block text-xs font-bold tracking-[0.3em] text-mute hover:text-lime">
        TOP ↑
      </button>
    </Container>
  );
}
