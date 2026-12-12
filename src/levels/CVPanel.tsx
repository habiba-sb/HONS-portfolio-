import { useEffect, useState } from 'react';
import { Window } from '../components/Window';
import './levels.css';
import { levelById } from '../content/levels';

const base = import.meta.env.BASE_URL;
const IMG = `${base}cv/cv-page.png`;
const PDF = `${base}cv/Habiba_Balboul_CV.pdf`;
const ZOOMS = [1, 1.35, 1.75, 2.25];

/** Player Profile — the complete CV as one page, with zoom and download. */
export function CVPanel({ onClose }: { onClose: () => void }) {
  const [z, setZ] = useState(0);
  const [hasPdf, setHasPdf] = useState(false);
  useEffect(() => {
    fetch(PDF, { method: 'HEAD' }).then((r) => setHasPdf(r.ok && !(r.headers.get('content-type') ?? '').includes('html'))).catch(() => setHasPdf(false));
  }, []);
  return (
    <Window title="Player Profile · My CV" tag={`LEVEL ${levelById('cv').num}`} onClose={onClose} className="cv-window" footer={
      <>
        <div className="row-gap">
          <button className="pbtn icon" onClick={() => setZ(Math.max(0, z - 1))} disabled={z === 0} aria-label="Zoom out">−</button>
          <span className="t-ui zoom-label">{Math.round(ZOOMS[z] * 100)}%</span>
          <button className="pbtn icon" onClick={() => setZ(Math.min(ZOOMS.length - 1, z + 1))} disabled={z === ZOOMS.length - 1} aria-label="Zoom in">+</button>
        </div>
        <div className="row-gap">
          <a className="pbtn sm" href={IMG} target="_blank" rel="noreferrer">Open large view</a>
          {hasPdf && <a className="pbtn sm gold" href={PDF} download>Download PDF</a>}
        </div>
      </>
    }>
      <div className="cv-stage">
        <img className="cv-page" src={IMG} style={{ width: `${ZOOMS[z] * 100}%` }} alt="Habiba Balboul's CV: Mechatronics Engineering student at Qatar University. Sections: Profile, Education, Research Experience, Leadership & Activities, Honors & Awards, Skills & Languages." />
      </div>
    </Window>
  );
}
