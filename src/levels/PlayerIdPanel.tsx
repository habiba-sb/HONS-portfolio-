import { playerCard } from '../content/player';
import { avatar } from '../engine/sprites';
import { SpriteImg } from '../components/SpriteImg';
import { Window } from '../components/Window';
import './levels.css';
import { levelById } from '../content/levels';

/** Meet the Player — the player's character sheet. */
export function PlayerIdPanel({ onClose }: { onClose: () => void }) {
  return (
    <Window title="Player ID" tag={`LEVEL ${levelById('player').num}`} onClose={onClose} footer={<><span className="t-ui muted">Player 1 · ready</span><button className="pbtn gold" onClick={onClose}>Continue ▶</button></>}>
      <div className="idcard">
        <div className="id-portrait">
          <div className="id-frame"><SpriteImg def={avatar.down[0]} scale={7} label="Pixel-art avatar: curly dark brown hair and thick-framed glasses" /></div>
          <div className="id-anim" aria-hidden="true">
            <SpriteImg def={avatar.side[1]} scale={3} />
            <SpriteImg def={avatar.up[0]} scale={3} />
            <SpriteImg def={avatar.side[1]} scale={3} flip />
          </div>
        </div>
        <div className="id-info">
          <div className="tag">PLAYER 1</div>
          <h3 className="id-name">{playerCard.name}</h3>
          <dl className="id-stats">
            {playerCard.stats.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
          </dl>
          <blockquote className="id-motto">“{playerCard.motto}”</blockquote>
        </div>
      </div>
    </Window>
  );
}
