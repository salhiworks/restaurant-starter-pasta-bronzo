// Where and when. The address, phone, today's status, weekly hours and delivery areas are the
// engine's (restaurant settings); only the words around them are content.
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { useContent } from '../lib/content';
import { phone, price } from '../lib/format';
import { Link } from '../lib/router';
import { small } from '../lib/shapes';
import { menu } from '../lib/store';
import { WithNumerals } from './Num';
import { Edge, Photo, Tear } from './Paper';
import { StatusLine } from './StatusLine';
import { WeekHours } from './WeekHours';

export function Visit() {
  const c = useContent();
  const { ordering: s } = useReadable(menu);
  const a = s?.business.address;
  const zones = s?.methods.delivery.enabled ? s.methods.delivery.zones ?? [] : [];
  const place = c.image('visit.image');
  return (
    <div className="visit">
      {place && <Tear className="visit-tear" eager><Photo path={place.path} w={place.w} alt={place.alt} sizes="(min-aspect-ratio: 3/2) 115vw, 150vw" eager /></Tear>}
      <section className="visit-top" aria-labelledby="visit-h">
        <h1 id="visit-h" className="huge ink">{small(c.text('visit.title'))}</h1>
        <div className="visit-where">
          {a && <address className="big">{a.line1}{a.line2 && <>, {a.line2}</>}<br />{[a.locality, a.region].filter(Boolean).join(', ')} {a.postcode}</address>}
          {c.text('visit.parking') && <p>{c.text('visit.parking')}</p>}
          {s?.business.phone && <p><a href={`tel:${s.business.phone}`} className="text-btn num">{phone(s.business.phone)}</a></p>}
          {s && <StatusLine status={s} />}
        </div>
        <div className="visit-body">{c.text('visit.body').split(/\n{2,}/).map((p, i) => <p key={i} className={i ? undefined : 'lead'}>{p}</p>)}</div>
      </section>
      <div className="pale visit-facts">
        <Edge side="top" />
        <section><WeekHours headClass="huge" /></section>
        <section aria-labelledby="delivery">
          <h2 id="delivery" className="huge">delivery</h2>
          {s && (zones.length === 0
            ? <p className="lead">We are not delivering right now. Pickup is on whenever we are open.</p>
            : (
              <>
                <p className="lead"><WithNumerals text={`About ${s.methods.delivery.prepMinutes} minutes to your door.`} /></p>
                <ul className="zones">
                  {zones.map((z) => <li key={z.id}><strong>{z.name}</strong><span className="num">{z.fee ? price(z.fee, s.currency) : 'Free'}</span>{z.minimum ? <small>for orders from <span className="num">{price(z.minimum, s.currency)}</span></small> : null}</li>)}
                </ul>
              </>
            ))}
          {s?.methods.pickup.enabled && <p><WithNumerals text={`Picking up is quicker: about ${s.methods.pickup.prepMinutes} minutes after we accept your order.`} /></p>}
          <p><Link to="/menu" className="label-btn label-btn--big">Order now</Link></p>
        </section>
        <Edge side="bottom" />
      </div>
    </div>
  );
}
