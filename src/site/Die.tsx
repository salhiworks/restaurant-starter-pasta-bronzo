// The story: why the pasta is rough, in the order it happens. Beside every step lies a raw shape.
import { useContent } from '../lib/content';
import { Link } from '../lib/router';
import { small, useShapes } from '../lib/shapes';
import { Edge, Photo, Raw, Tear } from './Paper';

export function Die() {
  const c = useContent(); const s = useShapes(); const image = c.image('die.image');
  const steps = c.list('die.steps'); const pieces = s.all.filter((x) => !x.long);
  return (
    <div className="die">
      {image && <Tear className="die-tear" eager><Photo path={image.path} w={image.w} alt={image.alt} sizes="(min-aspect-ratio: 3/2) 115vw, 150vw" eager /></Tear>}
      <header className="die-head">
        <h1 className="huge ink">{small(c.text('die.title'))}</h1>
        <p className="lead">{c.text('die.intro')}</p>
      </header>
      <div className="pale die-steps">
        <Edge side="top" />
        <ol>
          {steps.map((x, i) => {
            const piece = pieces[(i * 2) % Math.max(1, pieces.length)];
            return <li key={i}>{piece && <span className="die-piece" aria-hidden="true"><Raw shape={piece} sizes="420px" /></span>}<div><h2 className="huge">{small(String(x.title ?? ''))}</h2><p className="lead">{String(x.text ?? '')}</p></div></li>;
          })}
        </ol>
        <Edge side="bottom" />
      </div>
      <p className="die-end"><Link to="/menu" className="big-link">pick a shape</Link></p>
    </div>
  );
}
