// 기술 장면: 왼쪽에서 분야를 고르면 오른쪽에 그 기술로 했던 작업이 나옵니다
import skills from '../content/skills.json';
import { Container, Heading } from '../ui';
import { SidebarTabs, TagList } from '../ui/SidebarTabs';

export function Skills() {
  return (
    <Container className="!py-16">
      <Heading kicker={skills.kicker} title={skills.title}>
        {skills.description}
      </Heading>
      <SidebarTabs
        label={skills.listLabel}
        items={skills.groups.map((g) => ({
          name: g.name,
          sub: g.skills.join(', '),
          content: () => (
            <>
              <TagList tags={g.skills} />
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {g.items.map((item) => (
                  <li key={item.title} className="rounded-lg border border-line bg-ink p-4">
                    <p className="flex items-center justify-between gap-2 text-sm font-bold text-lime">
                      {item.title}
                      {/* V-Hub에서 한 작업에만 표시합니다 */}
                      {item.tag && <span className="rounded-full bg-line px-2 py-0.5 text-[11px] whitespace-nowrap text-mute">{item.tag}</span>}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-white">{item.body}</p>
                  </li>
                ))}
              </ul>
            </>
          ),
        }))}
      />
    </Container>
  );
}
