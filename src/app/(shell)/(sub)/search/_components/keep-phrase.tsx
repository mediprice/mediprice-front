/** "물리치료·재활"처럼 가운뎃점으로 이은 말이 점에서 줄바꿈되지 않게 한다. 띄어쓰기에서는 그대로 줄바꿈된다. */
/** "(사)한국…"처럼 괄호 접두로 시작하는 병원 이름에서 접두만 한 줄에 남지 않게 뒤 두 글자와 묶는다. */
export function KeepNamePrefix({ name }: { name: string }) {
  const match = /^(\([^)]{1,4}\)\s?\S{0,2})(.*)$/u.exec(name);
  if (!match) return name;
  return (
    <>
      <span className="whitespace-nowrap">{match[1]}</span>
      {match[2]}
    </>
  );
}

export function KeepPhrase({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\s+)/).map((part, index) =>
        part.includes('·') ? (
          <span key={index} className="whitespace-nowrap">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
