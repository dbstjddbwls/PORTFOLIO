// Canvas 2D 장면: 왼쪽에서 분야를 고르면 오른쪽에서 직접 만져 볼 수 있습니다
import demos from '../content/demos.json';
import { Container, Heading } from '../ui';
import { SidebarTabs, TagList } from '../ui/SidebarTabs';
import { Blueprint } from './canvas/Blueprint';
import { ImageEditor } from './canvas/ImageEditor';
import { LiveChart } from './canvas/LiveChart';
import { SeatMap } from './canvas/SeatMap';
import { Signature } from './canvas/Signature';

const text = demos.canvas;

// 순서를 바꾸면 화면의 탭 순서도 바뀝니다
const DEMOS = [
  { info: text.blueprint, Demo: Blueprint },
  { info: text.chart, Demo: LiveChart },
  { info: text.seats, Demo: SeatMap },
  { info: text.sign, Demo: Signature },
  { info: text.image, Demo: ImageEditor },
];

export function CanvasLab() {
  return (
    <Container className="!py-16">
      <Heading kicker={text.kicker} title={text.title}>
        {text.description}
      </Heading>
      <SidebarTabs
        label={text.listLabel}
        items={DEMOS.map(({ info, Demo }) => ({
          name: info.name,
          sub: info.summary,
          content: (active) => (
            <>
              <TagList tags={info.fields} />
              <Demo active={active} />
            </>
          ),
        }))}
      />
    </Container>
  );
}
