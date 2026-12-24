// JSON 문구를 화면용으로 바꾸는 도우미
import { Fragment } from 'react';

/** JSON 문구의 표기: *강조* 는 연두색, \n 은 줄바꿈 */
export function Rich({ text }: { text: string }) {
  return text.split('\n').map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line.split('*').map((part, j) => (j % 2 ? <span key={j} className="text-lime">{part}</span> : part))}
    </Fragment>
  ));
}

/** JSON 문구의 {이름} 자리를 값으로 채웁니다. 모르는 이름은 그대로 둡니다. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (all, key: string) => String(values[key] ?? all));
