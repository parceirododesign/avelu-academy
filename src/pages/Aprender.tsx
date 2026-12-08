import { useEffect, useState } from 'react';
import { listLessons, markLessonDone } from '../lib/db';
import type { Lesson } from '../lib/types';

export default function Aprender() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const load = () => listLessons().then(setLessons);
  useEffect(() => {
    void load();
  }, []);
  const tracks = [...new Set(lessons.map((l) => l.track))];
  return (
    <>
      <h1>Aprender</h1>
      {tracks.map((track) => {
        const items = lessons.filter((l) => l.track === track);
        const done = items.filter((l) => l.done).length;
        return (
          <section key={track} className="card">
            <h2>{track} <small className="muted">{done} de {items.length}</small></h2>
            <ul className="lessons">
              {items.map((l) => (
                <li key={l.id}>
                  <span>{l.done ? '✓ ' : ''}{l.title}{l.duration_min ? ` · ${l.duration_min} min` : ''}</span>
                  {l.video_url && <a href={l.video_url} target="_blank" rel="noreferrer">Assistir</a>}
                  {!l.done && <button className="link" onClick={() => markLessonDone(l.id).then(load)}>Marcar como vista</button>}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
