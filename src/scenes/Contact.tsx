// 마지막 장면: 연락 링크와 이메일 복사
import { useState } from 'react';
import contact from '../content/contact.json';
import site from '../content/site.json';
import { useStage } from '../headless/stage';
import { Container, LinkButton } from '../ui';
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
      <div className="reveal mt-8 flex flex-wrap justify-center gap-3" style={{ '--d': 0.2 } as React.CSSProperties}>
        <LinkButton primary href={`mailto:${profile.email}`}>{contact.email}</LinkButton>
        <LinkButton href={profile.github}>{contact.github}</LinkButton>
        <LinkButton href={profile.vhub}>{contact.vhub}</LinkButton>
        <LinkButton href={profile.league}>{contact.league}</LinkButton>
      </div>
      <button
        type="button"
        className="mt-6 text-sm text-mute underline-offset-4 hover:text-lime hover:underline"
        onClick={() => navigator.clipboard.writeText(profile.email).then(() => setCopied(true))}
      >
        {profile.email} · {copied ? contact.copied : contact.copy}
      </button>
      <button type="button" onClick={() => stage.goTo('home')} className="mx-auto mt-12 block text-xs font-bold tracking-[0.3em] text-mute hover:text-lime">
        {contact.top}
      </button>
    </Container>
  );
}
