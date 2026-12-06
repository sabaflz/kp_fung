import { useId } from 'react'

/* The cast of the showcase deck: one drawn character each for the three of
   us, and one for Jordan.

   Ours borrow a few cues from our own photos (hair, what we were wearing) so
   the room can tell who is who. Jordan is drawn on purpose as a single-colour
   stand-in with nothing taken from the real person, because the interview is
   anonymous. Jordan's parent, who only exists in the story we wrote, is a
   stand-in in a second colour.

   Each one is a waist-up figure in a 300 by 320 box. The body runs off the
   bottom of the box, so a figure can stand on the bottom edge of a slide. */

const DARK = '#1C2333'
const GOLD = '#DDAE3F'

export const CAST = {
  saba: { skin: '#F4CFB4', shade: '#E4B696', hair: '#B5562B', hairLo: '#B5562B', style: 'bob', body: '#1F2C4D', mouth: '#8A3B2E' },
  derek: { skin: '#D8A57C', shade: '#C28D63', hair: '#241C1A', hairLo: '#241C1A', style: 'curls', body: '#1D2028', mouth: '#6E3327' },
  allie: { skin: '#F1CBAE', shade: '#DFB291', hair: '#5A3824', hairLo: '#A8794F', style: 'long', body: '#202127', mouth: '#8A3B2E' },
  jordan: { skin: '#D6EAF7', shade: '#B4D7EE', hair: '#00568F', hairLo: '#00568F', style: 'crop', body: '#0078B3', mouth: '#003B71', mono: true, eye: '#003B71', cheek: '#92CCF0' },
  // Jordan's parent in the story we wrote: a stand-in too, in the palette's purple.
  mom: { skin: '#EAE3F5', shade: '#D3C8E9', hair: '#583985', hairLo: '#583985', style: 'bob', body: '#846EAD', mouth: '#3B2463', mono: true, eye: '#3B2463', cheek: '#BCA9E0' },
}

const MOUTH = {
  happy: 'M135 159Q150 173 165 159',
  worried: 'M137 164Q150 160 163 164',
  sad: 'M136 168Q150 157 164 168',
}
const BROWS = {
  happy: 'M121 116Q130 111 139 115M161 115Q170 111 179 116',
  worried: 'M121 117Q131 113 140 111M160 111Q169 113 179 117',
  sad: 'M121 119Q131 114 140 109M160 109Q169 114 179 119',
}

function HairBack({ c, fill }) {
  if (c.style === 'bob') return <path fill={fill} d="M92 122C86 52 214 52 208 122C210 160 218 190 216 214C214 232 196 236 186 226L114 226C104 236 86 232 84 214C82 190 90 160 92 122Z" />
  if (c.style === 'long') return <path fill={fill} d="M90 122C84 50 216 50 210 122C212 170 230 206 226 262C222 284 198 284 192 264L108 264C102 284 78 284 74 262C70 206 88 170 90 122Z" />
  return null
}

function HairFront({ c, fill }) {
  if (c.style === 'bob' || c.style === 'long') {
    const low = c.style === 'long' ? 190 : 182
    return (
      <g fill={fill}>
        <path d={`M150 66C118 60 90 84 92 128C92 150 96 168 98 ${low}C100 150 112 112 150 86Z`} />
        <path d={`M150 66C182 60 210 84 208 128C208 150 204 168 202 ${low}C200 150 188 112 150 86Z`} />
      </g>
    )
  }
  if (c.style === 'curls') {
    const curls = [[104, 101, 15], [116, 83, 17], [134, 73, 18], [154, 69, 18], [174, 75, 17], [190, 89, 16], [198, 107, 13], [128, 93, 14], [150, 89, 14], [172, 93, 14], [99, 119, 9], [201, 119, 9]]
    return (
      <g fill={fill}>
        <path d="M98 122C92 62 208 62 202 122C196 104 178 92 150 92C122 92 104 104 98 122Z" />
        {curls.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}
      </g>
    )
  }
  return <path fill={fill} d="M96 126C88 56 212 56 204 126C200 106 188 92 166 90C142 88 112 98 96 126Z" />
}

/* What each of us was wearing, drawn over the body. */
function Outfit({ who, c }) {
  if (who === 'saba') return (
    <g>
      <path fill="#7C2242" d="M121 229C126 264 138 302 140 340L160 340C162 302 174 264 179 229Z" />
      <path fill="none" stroke="#C5CAD4" strokeWidth="7" strokeLinecap="round" d="M121 231C126 264 137 300 139 338M179 231C174 264 163 300 161 338" />
      <path fill={c.skin} d="M131 228C135 252 165 252 169 228Z" />
      <path fill="none" stroke={GOLD} strokeWidth="1.6" d="M137 236Q150 268 163 236" />
      <path fill={GOLD} d="M150 262c-3-5-9-1-6 3l6 6l6-6c3-4-3-8-6-3z" />
    </g>
  )
  if (who === 'derek') return (
    <g>
      <path fill="#FFFFFF" d="M123 228L150 304L177 228Z" />
      <path fill={GOLD} d="M142 238L158 238L155 252L145 252Z" />
      <path fill="#C99A2E" d="M145 252L155 252L160 290L150 302L140 290Z" />
      <path fill="#FFFFFF" stroke="#E3E7EE" strokeWidth="1.2" d="M131 224L150 240L137 252L125 231Z" />
      <path fill="#FFFFFF" stroke="#E3E7EE" strokeWidth="1.2" d="M169 224L150 240L163 252L175 231Z" />
      <path fill="none" stroke="#343946" strokeWidth="3" strokeLinecap="round" d="M122 230L150 306L178 230" />
      <circle cx="196" cy="270" r="4" fill={GOLD} />
    </g>
  )
  if (who === 'allie') return (
    <g>
      <path fill={c.skin} d="M124 229C128 262 172 262 176 229Z" />
      <path fill="none" stroke={GOLD} strokeWidth="1.6" d="M134 234Q150 262 166 234" />
      <circle cx="150" cy="248" r="2.6" fill={GOLD} />
    </g>
  )
  if (who === 'mom') return (
    <g>
      <path fill={c.skin} d="M126 229C130 256 170 256 174 229Z" />
      <path fill="none" stroke={c.hair} strokeWidth="5" strokeLinecap="round" d="M124 230C129 260 171 260 176 230" />
    </g>
  )
  return (
    <g>
      <path fill={c.skin} d="M134 229L150 252L166 229Z" />
      <path fill="none" stroke={c.skin} strokeWidth="3.4" strokeLinecap="round" d="M139 246L137 278M161 246L163 278" />
    </g>
  )
}

const armStyle = (x, deg, up) => ({
  transformOrigin: `${x}px 252px`,
  transform: up ? `rotate(${deg}deg)` : 'rotate(0deg)',
  opacity: up ? 1 : 0,
  transition: 'transform .7s cubic-bezier(.3,1.25,.5,1), opacity .12s linear',
})

/* An arm that only exists while it is up: a wave reaches ear height, and a
   raised hand (`high`) goes above the head. */
function Arm({ side, up, wave, high, hold, c }) {
  const x = side === 'r' ? 224 : 76
  const len = high ? 126 : 84
  const deg = high ? 167 : 152
  return (
    <g style={armStyle(x, side === 'r' ? -deg : deg, up)}>
      <g className={wave && up ? `cast-wave-${side}` : undefined} style={{ transformOrigin: `${x}px 252px` }}>
        <rect x={x - 16} y="246" width="32" height={len - 4} rx="16" fill={c.body} />
        {hold === 'weight' && (
          <g fill="#1C2333">
            <rect x={x - 34} y={252 + len - 7} width="68" height="10" rx="5" />
            <rect x={x - 46} y={252 + len - 22} width="14" height="40" rx="5" />
            <rect x={x + 32} y={252 + len - 22} width="14" height="40" rx="5" />
          </g>
        )}
        <circle cx={x} cy={252 + len - 2} r="15" fill={c.skin} />
      </g>
    </g>
  )
}

function Figure({ who, raise, wave, high, hold, mood = 'happy', prop, look = 0, delay = 0 }) {
  const c = CAST[who] || CAST.jordan
  const gid = `cast${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const hairFill = c.hairLo !== c.hair ? `url(#${gid})` : c.hair
  const bob = { animationDelay: `${delay}s` }
  const eye = c.eye || DARK
  const cheek = c.cheek || '#EE8672'
  return (
    <>
      {c.hairLo !== c.hair && (
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
            <stop offset=".45" stopColor={c.hair} /><stop offset="1" stopColor={c.hairLo} />
          </linearGradient>
        </defs>
      )}
      <g className="cast-bob" style={bob}><HairBack c={c} fill={hairFill} /></g>
      <Arm side="l" up={raise === 'l'} wave={wave} high={high} hold={hold} c={c} />
      <Arm side="r" up={raise === 'r'} wave={wave} high={high} hold={hold} c={c} />
      {who === 'jordan' && <path fill="#00639A" d="M102 238C92 196 208 196 198 238C182 254 118 254 102 238Z" />}
      <rect x="134" y="176" width="32" height="62" rx="14" fill={c.shade} />
      <path fill={c.body} d="M54 344C54 266 80 234 126 228L174 228C220 234 246 266 246 344Z" />
      <Outfit who={who} c={c} />
      {c.style === 'long' && (
        <g fill={hairFill}>
          <path d="M97 150C88 188 76 218 74 258C72 290 104 298 112 274C118 250 114 222 124 198C110 190 100 170 97 150Z" />
          <path d="M203 150C212 188 224 218 226 258C228 290 196 298 188 274C182 250 186 222 176 198C190 190 200 170 203 150Z" />
        </g>
      )}
      <g className="cast-bob" style={bob}>
        <circle cx="97" cy="134" r="9" fill={c.shade} />
        <circle cx="203" cy="134" r="9" fill={c.shade} />
        <path fill={c.skin} d="M98 118C98 70 202 70 202 118C202 162 180 188 150 188C120 188 98 162 98 118Z" />
        <HairFront c={c} fill={c.hair} />
        <circle cx="118" cy="151" r="9" fill={cheek} opacity={c.mono ? 0.55 : 0.26} />
        <circle cx="182" cy="151" r="9" fill={cheek} opacity={c.mono ? 0.55 : 0.26} />
        <path fill="none" stroke={c.hair} strokeWidth="3.2" strokeLinecap="round" d={BROWS[mood] || BROWS.happy} />
        <g className="cast-eye" style={{ animationDelay: `${delay + 1.2}s` }}>
          <ellipse cx={130 + look * 2.2} cy="131" rx="5" ry="6.4" fill={eye} />
          <ellipse cx={170 + look * 2.2} cy="131" rx="5" ry="6.4" fill={eye} />
        </g>
        <path fill="none" stroke={c.shade} strokeWidth="2.6" strokeLinecap="round" d="M150 139q-4 9 2 11" />
        {who === 'derek' && (
          <g fill={c.hair} opacity=".88">
            <path d="M133 156Q150 147 167 156Q150 153 133 156Z" />
            <path d="M139 174Q150 181 161 174Q160 187 150 188Q140 187 139 174Z" />
          </g>
        )}
        <path fill="none" stroke={c.mouth} strokeWidth="3.4" strokeLinecap="round" d={MOUTH[mood] || MOUTH.happy} />
        {(who === 'saba' || who === 'derek') && (
          <g fill={who === 'saba' ? GOLD : '#EEF2F7'}><circle cx="96" cy="145" r="2.6" /><circle cx="204" cy="145" r="2.6" /></g>
        )}
      </g>
      {prop === 'note' && (
        <g transform="rotate(-8 208 290)">
          <rect x="178" y="250" width="64" height="92" rx="7" fill="#FFFFFF" stroke="#D3D6DC" strokeWidth="2" />
          <rect x="199" y="243" width="22" height="12" rx="4" fill="#677083" />
          <path fill="none" stroke="#92CCF0" strokeWidth="3.2" strokeLinecap="round" d="M189 270H231M189 283H231M189 296H220M189 309H228" />
          <circle cx="180" cy="318" r="13" fill={c.skin} />
        </g>
      )}
    </>
  )
}

/* A character from the waist up. `w` is the width in slide pixels. */
export function Person({ who, w = 240, raise, wave = false, high = false, hold, mood, prop, look = 0, delay = 0, style }) {
  return (
    <svg className="cast" viewBox="0 0 300 320" width={w} height={Math.round(w * 320 / 300)} aria-hidden="true" style={{ display: 'block', flex: 'none', ...style }}>
      <Figure who={who} raise={raise} wave={wave} high={high} hold={hold} mood={mood} prop={prop} look={look} delay={delay} />
    </svg>
  )
}

/* Just the head, in a circle: for name tags and the speaker label. */
export function Face({ who, size = 44, bg = '#E6F2F7', ring, style }) {
  return (
    <span aria-hidden="true" style={{ width: size, height: size, borderRadius: '50%', overflow: 'hidden', background: bg, display: 'block', flex: 'none', boxShadow: ring ? `0 0 0 ${Math.max(2, size / 22)}px ${ring}` : undefined, ...style }}>
      <svg className="cast cast-still" viewBox="66 44 168 168" width={size} height={size} style={{ display: 'block' }}>
        <Figure who={who} />
      </svg>
    </span>
  )
}
