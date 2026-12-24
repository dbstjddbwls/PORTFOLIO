// 마지막 장면: 구직 문구와 이메일 복사
import { useState } from 'react';
import contact from '../content/contact.json';
import site from '../content/site.json';
import { useStage } from '../headless/stage';
import { Container } from '../ui';
import { Rich } from '../ui/text';

export function Contact() {
  const stage = useStage();
  const { profile } = site;
  // 이메일을 복사했는지 여부
  const [copied, setCopied] = useState(false);

  return (
    <Container className="text-center">
      <p className="reveal text-xs font-bold tracking-[0.3em] text-lime uppercase">{contact.kicker}</p>
      <h2 className="reveal mt-4 text-4xl leading-tight font-extrabold md:text-7xl" style={{ '--d': 0.1 } as React.CSSProperties}>
        <Rich text={contact.title} />
      </h2>
      <button
        type="button"
        className="reveal mt-8 text-sm text-mute underline-offset-4 hover:text-lime hover:underline"
        onClick={() => navigator.clipboard.writeText(profile.email).then(() => setCopied(true))}
      >
        {profile.email} · {copied ? contact.copied : contact.copy}
      </button>
      <a href={profile.github} target="_blank" rel="noreferrer" className="reveal mx-auto mt-3 block w-fit text-xs text-mute underline underline-offset-4 hover:text-lime">
        {contact.github}
      </a>
      <button type="button" onClick={() => stage.goTo('home')} className="mx-auto mt-12 block text-xs font-bold tracking-[0.3em] text-mute hover:text-lime">
        {contact.top}
      </button>
    </Container>
  );
}
