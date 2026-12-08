import { useId } from 'react'

/* The cast of the showcase deck: small full-body characters with big heads,
   so a face still reads from the back of a room.

   The three of us borrow a few cues from our own photos (hair, what we were
   wearing) so the room can tell who is who. Jordan, Jordan's parent and the
   older member are made up: nothing about them is taken from a real person.
   Jordan is a real interview with the name changed, and the drawing is not
   what he looks like. Jordan's friend is made up too. The tester is
   nobody: a stand-in for anyone who was handed our flyer.

   Each figure is drawn in a 300 by 362 box and stands on its bottom edge. */

const DARK = '#1C2333'
const GOLD = '#DDAE3F'
const VIEW_H = 362

export const CAST = {
  saba: { skin: '#F4CFB4', shade: '#E4B696', hair: '#B5562B', hairLo: '#B5562B', style: 'bob', body: '#1F2C4D', legs: '#2A2F3F', shoe: '#14161D', mouth: '#8A3B2E' },
  derek: { skin: '#D8A57C', shade: '#C28D63', hair: '#241C1A', hairLo: '#241C1A', style: 'curls', body: '#1D2028', legs: '#1D2028', shoe: '#0B0C10', mouth: '#6E3327' },
  allie: { skin: '#F1CBAE', shade: '#DFB291', hair: '#5A3824', hairLo: '#A8794F', style: 'long', body: '#202127', legs: '#3B4A66', shoe: '#14161D', mouth: '#8A3B2E' },
  jordan: { skin: '#E9BA92', shade: '#D5A077', hair: '#3A2A22', hairLo: '#3A2A22', style: 'crop', body: '#0078B3', legs: '#55617A', shoe: '#FFFFFF', mouth: '#7A3B2E' },
  mom: { skin: '#E4B38C', shade: '#CD9A70', hair: '#3A2A22', hairLo: '#3A2A22', style: 'bob', body: '#846EAD', legs: '#3F3A52', shoe: '#14161D', mouth: '#7A3B2E' },
  friend: { skin: '#B97A4E', shade: '#A26840', hair: '#1F1614', hairLo: '#1F1614', style: 'long', body: '#D9486E', legs: '#3B4A66', shoe: '#FFFFFF', mouth: '#6E2F27' },
  tester: { skin: '#C98F62', shade: '#B27A4E', hair: '#2B1D17', hairLo: '#2B1D17', style: 'bun', body: '#FEC941', legs: '#3F3A52', shoe: '#14161D', mouth: '#7A3B2E' },
  // People in a crowd.
  p1: { skin: '#E0AC84', shade: '#C9946B', hair: '#2A1E18', hairLo: '#2A1E18', style: 'crop', body: '#2E8B6E', legs: '#3B4A66', shoe: '#FFFFFF', mouth: '#7A3B2E' },
  p2: { skin: '#8E5B3A', shade: '#774A2D', hair: '#17110F', hairLo: '#17110F', style: 'curls', body: '#E07B39', legs: '#2A2F3F', shoe: '#14161D', mouth: '#5E2A22' },
  p3: { skin: '#F3D2B8', shade: '#DFB899', hair: '#C9A24A', hairLo: '#C9A24A', style: 'bob', body: '#5B6FD6', legs: '#3F3A52', shoe: '#14161D', mouth: '#8A3B2E' },
  elder: { skin: '#F0CFB6', shade: '#DDB69A', hair: '#C3C8D1', hairLo: '#C3C8D1', style: 'crop', body: '#A63A62', legs: '#8E96A5', shoe: '#14161D', mouth: '#8A3B2E', brow: '#9AA2B0' },
}

const MOUTH = {
  happy: 'M135 159Q150 173 165 159',
  calm: 'M138 161Q150 169 162 161',
  worried: 'M137 164Q150 160 163 164',
  sad: 'M136 168Q150 157 164 168',
  think: 'M140 165Q150 161 161 166',
}
const BROWS = {
  happy: 'M121 116Q130 111 139 115M161 115Q170 111 179 116',
  calm: 'M122 116Q130 113 139 115M161 115Q170 113 178 116',
  worried: 'M121 117Q131 113 140 111M160 111Q169 113 179 117',
  sad: 'M121 119Q131 114 140 109M160 109Q169 114 179 119',
  // one brow up, one down
  think: 'M121 113Q130 106 139 110M161 117Q170 115 179 118',
}

function HairBack({ c, fill }) {
  if (c.style === 'bob') return <path fill={fill} d="M92 122C86 52 214 52 208 122C210 160 218 190 216 214C214 232 196 236 186 226L114 226C104 236 86 232 84 214C82 190 90 160 92 122Z" />
  if (c.style === 'long') return <path fill={fill} d="M90 122C84 50 216 50 210 122C212 170 230 206 226 262C222 284 198 284 192 264L108 264C102 284 78 284 74 262C70 206 88 170 90 122Z" />
  if (c.style === 'bun') return <circle cx="150" cy="58" r="25" fill={fill} />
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

/* What each one wears, drawn over the torso (which ends at y 300). */
function Outfit({ who, c }) {
  if (who === 'saba') return (
    <g>
      <path fill="#7C2242" d="M137 200L163 200L167 300L133 300Z" />
      <path fill="none" stroke="#C5CAD4" strokeWidth="4.5" strokeLinecap="round" d="M136 203L132 297M164 203L168 297" />
      <path fill={c.skin} d="M139 200C141 213 159 213 161 200Z" />
      <path fill={GOLD} d="M150 226c-2.4-4-7.2-.8-4.8 2.4l4.8 4.8l4.8-4.8c2.4-3.2-2.4-6.4-4.8-2.4z" />
    </g>
  )
  if (who === 'derek') return (
    <g>
      <path fill="#FFFFFF" d="M135 200L165 200L150 254Z" />
      <path fill={GOLD} d="M145.5 208L154.5 208L153 216L147 216Z" />
      <path fill="#C99A2E" d="M147 216L153 216L156 240L150 248L144 240Z" />
      <path fill="#FFFFFF" stroke="#E3E7EE" strokeWidth="1" d="M139 198L150 209L141 218L134 204Z" />
      <path fill="#FFFFFF" stroke="#E3E7EE" strokeWidth="1" d="M161 198L150 209L159 218L166 204Z" />
      <path fill="none" stroke="#3D4250" strokeWidth="2.4" strokeLinecap="round" d="M134 203L150 256L166 203" />
      <circle cx="150" cy="274" r="3" fill="#3D4250" />
      <path fill={GOLD} d="M170 229h11v5h-11z" />
    </g>
  )
  if (who === 'allie') return (
    <g>
      <path fill={c.skin} d="M135 200C139 220 161 220 165 200Z" />
      <path fill="none" stroke={GOLD} strokeWidth="1.5" d="M141 204Q150 222 159 204" />
      <circle cx="150" cy="213" r="2.2" fill={GOLD} />
    </g>
  )
  if (who === 'mom') return (
    <g>
      <path fill="#EDE7F6" d="M138 200L162 200L165 300L135 300Z" />
      <path fill={c.skin} d="M139 200C141 214 159 214 161 200Z" />
    </g>
  )
  if (who === 'tester' || who === 'friend' || /^p\d$/.test(who)) return <path fill={c.skin} d="M137 200C140 215 160 215 163 200Z" />
  if (who === 'elder') return (
    <g>
      <path fill="#FFFFFF" d="M139 200L161 200L164 300L136 300Z" />
      <path fill={c.skin} d="M142 200L150 212L158 200Z" />
      <circle cx="150" cy="232" r="2.6" fill="#B9C0CC" /><circle cx="150" cy="252" r="2.6" fill="#B9C0CC" /><circle cx="150" cy="272" r="2.6" fill="#B9C0CC" />
    </g>
  )
  return (
    <g>
      <path fill={c.skin} d="M141 200L150 214L159 200Z" />
      <path fill="none" stroke="#E6F2F7" strokeWidth="2.6" strokeLinecap="round" d="M145 210L144 236M155 210L156 236" />
      <path fill="#006BA6" d="M128 262Q150 254 172 262L170 284Q150 289 130 284Z" />
    </g>
  )
}

const SH_Y = 214
const ARM = 76

/* Things a hand can hold. They stay upright whatever the arm is doing. */
const HELD = {
  bill: (x, y) => (
    <g>
      <path fill="#FFFFFF" stroke="#C9CED8" strokeWidth="1.6" strokeLinejoin="round" d={`M${x - 22} ${y - 70}H${x + 22}V${y + 2}l-7.3-5.5-7.4 5.5-7.3-5.5-7.3 5.5-7.4-5.5-7.3 5.5Z`} />
      <path fill="none" stroke="#D1480C" strokeWidth="3.4" strokeLinecap="round" d={`M${x - 13} ${y - 56}H${x + 13}M${x - 13} ${y - 43}H${x + 13}M${x - 13} ${y - 30}H${x + 3}`} />
    </g>
  ),
  note: (x, y) => (
    <g>
      <rect x={x - 22} y={y - 64} width="44" height="64" rx="5" fill="#FFFFFF" stroke="#C9CED8" strokeWidth="1.6" />
      <rect x={x - 8} y={y - 69} width="16" height="9" rx="3" fill="#677083" />
      <path fill="none" stroke="#92CCF0" strokeWidth="3" strokeLinecap="round" d={`M${x - 13} ${y - 48}H${x + 13}M${x - 13} ${y - 37}H${x + 13}M${x - 13} ${y - 26}H${x + 5}`} />
    </g>
  ),
  phone: (x, y) => (
    <g>
      <rect x={x - 14} y={y - 46} width="28" height="50" rx="6" fill="#14161D" />
      <rect x={x - 11} y={y - 42} width="22" height="40" rx="3" fill="#92CCF0" />
    </g>
  ),
  // The same phone from behind: what you see when someone is reading theirs.
  phoneb: (x, y) => (
    <g>
      <rect x={x - 14} y={y - 46} width="28" height="50" rx="6" fill="#14161D" />
      <rect x={x - 10.5} y={y - 42.5} width="10" height="10" rx="3" fill="#2B303B" />
      <circle cx={x - 5.5} cy={y - 37.5} r="2.6" fill="#5A6373" />
    </g>
  ),
  // For the speaker in the corner, held up in front of the chest.
  mic: (x, y) => (
    <g>
      <rect x={x - 7} y={y - 44} width="14" height="52" rx="6.5" fill="#FEC941" stroke={DARK} strokeWidth="3.6" />
      <circle cx={x} cy={y - 56} r="17" fill="#F4F6FA" stroke={DARK} strokeWidth="4.6" />
      <path fill="none" stroke="#7C8698" strokeWidth="3.4" strokeLinecap="round" d={`M${x - 8} ${y - 61}H${x + 8}M${x - 8} ${y - 52}H${x + 8}`} />
    </g>
  ),
  book: (x, y) => (
    <g>
      <rect x={x - 25} y={y - 58} width="50" height="64" rx="5" fill="#583985" />
      <rect x={x - 25} y={y - 58} width="10" height="64" rx="4" fill="#3E2763" />
      <rect x={x - 8} y={y - 46} width="26" height="15" rx="3" fill="#FFFFFF" opacity=".92" />
    </g>
  ),
  // A health plan card with no plan's name on it.
  card: (x, y) => (
    <g>
      <rect x={x - 36} y={y - 46} width="72" height="50" rx="8" fill="#FFFFFF" stroke="#B9C0CC" strokeWidth="1.8" />
      <path fill="#0078B3" d={`M${x - 36} ${y - 38}a8 8 0 0 1 8-8h56a8 8 0 0 1 8 8v6h-72z`} />
      <path fill="#0078B3" d={`M${x - 25} ${y - 17}h6v-6h6v6h6v6h-6v6h-6v-6h-6z`} />
      <path fill="none" stroke="#B9C0CC" strokeWidth="4" strokeLinecap="round" d={`M${x + 2} ${y - 20}H${x + 26}M${x + 2} ${y - 9}H${x + 18}`} />
    </g>
  ),
  // A magnifying glass, held up beside the head.
  glass: (x, y) => (
    <g>
      <path fill="none" stroke={DARK} strokeWidth="12" strokeLinecap="round" d={`M${x} ${y}V${y - 26}`} />
      <circle cx={x} cy={y - 66} r="41" fill="rgba(255,255,255,.5)" stroke={DARK} strokeWidth="9" />
      <path fill="none" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" d={`M${x - 24} ${y - 72}a26 26 0 0 1 14-18`} />
    </g>
  ),
  // A gym bag, hanging from the hand.
  bag: (x, y) => (
    <g>
      {/* two handles meeting at the hand, a barrel body, darker end caps, a zip and a pocket */}
      <path fill="none" stroke={DARK} strokeWidth="5" strokeLinecap="round" d={`M${x - 26} ${y + 30}Q${x - 6} ${y - 22} ${x + 14} ${y + 30}M${x - 14} ${y + 30}Q${x + 6} ${y - 22} ${x + 26} ${y + 30}`} />
      <rect x={x - 50} y={y + 24} width="100" height="48" rx="21" fill="#FEC941" stroke="rgba(0,10,30,.22)" strokeWidth="1.4" />
      <path fill="#D9A21B" d={`M${x - 29} ${y + 24}h-1a20 20 0 0 0-20 20v8a20 20 0 0 0 20 20h1zM${x + 29} ${y + 24}h1a20 20 0 0 1 20 20v8a20 20 0 0 1-20 20h-1z`} />
      <path fill="none" stroke={DARK} strokeWidth="2.6" strokeLinecap="round" strokeDasharray="1 5" d={`M${x - 24} ${y + 33}H${x + 24}`} />
      <rect x={x - 17} y={y + 45} width="34" height="19" rx="5" fill="none" stroke="#B07C00" strokeWidth="2.4" />
    </g>
  ),
}
/* Where a hand rests when it carries something. */
const REST = { weight: 7, bag: 9, mic: -50 }

/* Things that can be put on and taken off again. `gear` is 0 before they are
   on, 1 while they are on, 2 once they have been taken off: they slide on
   from above and drop away below. */
const gearStyle = (gear, delay = 0) => ({
  opacity: gear === 1 ? 1 : 0,
  transform: gear === 1 ? 'none' : gear === 2 ? 'translateY(90px) rotate(7deg)' : 'translateY(-30px)',
  transformBox: 'fill-box',
  transformOrigin: 'center',
  transition: `opacity .4s ease ${delay}s, transform .6s cubic-bezier(.4,.1,.5,1) ${delay}s`,
})

/* An arm, turned from the shoulder. `deg` is how far it is lifted away from
   the body: 0 hangs straight down, 150 is a wave, and a negative angle
   brings the hand across the front. */
function Arm({ side, deg, len = ARM, wave, swing, hold, gear, c }) {
  const x = side === 'r' ? 190 : 110
  const rot = side === 'r' ? -deg : deg
  const hy = SH_Y + len
  return (
    <g style={{ transformOrigin: `${x}px ${SH_Y}px`, transform: `rotate(${rot}deg)`, transition: 'transform .7s cubic-bezier(.3,1.25,.5,1)' }}>
      <g className={wave ? `cast-wave-${side}` : swing ? `cast-swing-${side}` : undefined} style={{ transformOrigin: `${x}px ${SH_Y}px` }}>
        <rect x={x - 12} y={SH_Y - 11} width="24" height={len + 6} rx="12" fill={c.body} stroke="rgba(0,10,30,.2)" strokeWidth="1.4" />
        {hold === 'weight' && (
          <g fill={DARK}>
            <rect x={x - 24} y={hy - 5} width="48" height="10" rx="5" />
            <rect x={x - 35} y={hy - 16} width="12" height="32" rx="5" />
            <rect x={x + 23} y={hy - 16} width="12" height="32" rx="5" />
          </g>
        )}
        {hold && HELD[hold] && <g transform={`rotate(${-rot} ${x} ${hy})`}><g style={gear == null ? undefined : gearStyle(gear, side === 'r' ? 0.22 : 0.1)}>{HELD[hold](x, hy)}</g></g>}
        <circle cx={x} cy={hy} r="12.5" fill={c.skin} />
      </g>
    </g>
  )
}

const PIN = { saba: 'Saba', derek: 'Derek', allie: 'Allie' }
function Figure({ who, raise, wave, high, hold, holdL, talk, mirror, think, mood: moodIn = 'happy', tilt = 0, look = 0, delay = 0, l, r, shadow = true, tag, age, kit, gear = 0, walking }) {
  const c = CAST[who] || CAST.jordan
  // Thinking it over: a hand comes up to the chin, one brow lifts.
  const mood = think ? 'think' : moodIn
  const gid = `cast${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const hairFill = c.hairLo !== c.hair ? `url(#${gid})` : c.hair
  const bob = { animationDelay: `${delay}s` }
  const isUp = (s) => raise === s || raise === 'both'
  const upDeg = (h) => (h === 'weight' ? 140 : high ? 160 : 150)
  const upLen = high ? 108 : ARM
  const rest = (h) => (!h || kit ? 7 : REST[h] ?? -24)
  const held = kit ? gear : undefined
  const aL = l ?? (isUp('l') ? upDeg(holdL) : rest(holdL))
  const aR = think ? -123 : r ?? (isUp('r') ? upDeg(hold) : rest(hold))
  const lean = tilt ? `rotate(${tilt} 150 196)` : undefined
  return (
    <>
      {c.hairLo !== c.hair && (
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
            <stop offset=".45" stopColor={c.hair} /><stop offset="1" stopColor={c.hairLo} />
          </linearGradient>
        </defs>
      )}
      {shadow && <ellipse cx="150" cy="392" rx="62" ry="6" fill="#00223F" opacity=".14" />}
      <g className={walking ? 'cast-walk' : undefined}>
      <g transform={lean}><g className="cast-bob" style={bob}><HairBack c={c} fill={hairFill} /></g></g>
      <g className={walking ? 'cast-step-a' : undefined} style={{ transformOrigin: '134px 292px' }}>
        <rect x="121" y="288" width="27" height="92" rx="10" fill={c.legs} />
        <path fill={c.shoe} stroke="rgba(0,10,30,.22)" strokeWidth="1.2" d="M112 386C112 377 119 372 128 372L149 372L149 392L118 392C114 392 112 389 112 386Z" />
      </g>
      <g className={walking ? 'cast-step-b' : undefined} style={{ transformOrigin: '165px 292px' }}>
        <rect x="152" y="288" width="27" height="92" rx="10" fill={c.legs} />
        <path fill={c.shoe} stroke="rgba(0,10,30,.22)" strokeWidth="1.2" d="M188 386C188 377 181 372 172 372L151 372L151 392L182 392C186 392 188 389 188 386Z" />
      </g>
      {kit && (
        <g style={gearStyle(gear, 0.16)}>
          <rect x="92" y="194" width="116" height="108" rx="28" fill="#FEC941" stroke="rgba(0,10,30,.2)" strokeWidth="1.4" />
          <path fill="none" stroke="#D9A21B" strokeWidth="7" strokeLinecap="round" d="M136 196C136 178 164 178 164 196" />
        </g>
      )}
      {who === 'jordan' && <path fill="#00639A" d="M119 211C112 186 188 186 181 211C171 221 129 221 119 211Z" />}
      <rect x="138" y="178" width="24" height="32" rx="10" fill={c.shade} />
      <path fill={c.body} d="M106 224C106 208 118 200 134 200L166 200C182 200 194 208 194 224L190 286C190 295 184 300 176 300L124 300C116 300 110 295 110 286Z" />
      <Outfit who={who} c={c} />
      {kit && (
        <>
          <g style={gearStyle(gear, 0.16)}><path fill="none" stroke="#D9A21B" strokeWidth="12" strokeLinecap="round" d="M119 208L116 268M181 208L184 268" /></g>
          <g style={gearStyle(gear, 0)}>
            <path fill="none" stroke="#14213D" strokeWidth="5.5" d="M133 228C133 194 167 194 167 228" />
            <path fill="#1F2C4D" d="M129 222H171L174 252L195 260L191 328C191 333 187 336 182 336H118C113 336 109 333 109 328L105 260L126 252Z" />
            <rect x="131" y="286" width="38" height="27" rx="6" fill="#32457A" />
          </g>
        </>
      )}
      {/* the three of us wear a small gold pin with our first name */}
      {PIN[who] && (
        <g>
          <rect x="120" y="236" width="29" height="12.5" rx="3.2" fill="#F2C445" stroke="#8A6508" strokeWidth="1" />
          <path fill="none" stroke="#FFF3C4" strokeWidth="1" strokeLinecap="round" d="M123 238.2H146" opacity=".8" />
          <text x="134.5" y="245.6" textAnchor="middle" fontFamily="'Inter', system-ui, sans-serif" fontSize="7.2" fontWeight="800" fill="#3D2C00" transform={mirror ? 'translate(269 0) scale(-1 1)' : undefined}>{PIN[who]}</text>
        </g>
      )}
      {tag && (
        <g transform="rotate(-4 150 238)">
          <rect x="116" y="213" width="68" height="48" rx="7" fill="#FFFFFF" stroke="rgba(0,10,30,.3)" strokeWidth="1.3" />
          <path fill="#003B71" d="M116 220a7 7 0 0 1 7-7h54a7 7 0 0 1 7 7v10h-68z" />
          <text x="150" y="226" textAnchor="middle" fontFamily="'Inter', system-ui, sans-serif" fontSize="9.5" fontWeight="800" letterSpacing="1.6" fill="#FFFFFF">HELLO</text>
          <text x="150" y="252" textAnchor="middle" fontFamily="'Newsreader', Georgia, serif" fontStyle="italic" fontSize="20" fontWeight="600" fill="#003B71">{tag}</text>
        </g>
      )}
      <g transform={lean}>
        <g className="cast-bob" style={bob}>
          <circle cx="97" cy="134" r="9" fill={c.shade} />
          <circle cx="203" cy="134" r="9" fill={c.shade} />
          <path fill={c.skin} d="M98 118C98 70 202 70 202 118C202 162 180 188 150 188C120 188 98 162 98 118Z" />
          <HairFront c={c} fill={c.hair} />
          <circle cx="118" cy="151" r="9" fill="#EE8672" opacity=".26" />
          <circle cx="182" cy="151" r="9" fill="#EE8672" opacity=".26" />
          <path fill="none" stroke={c.brow || c.hair} strokeWidth="3.2" strokeLinecap="round" d={BROWS[mood] || BROWS.happy} />
          <g className="cast-eye" style={{ animationDelay: `${delay + 1.2}s` }}>
            <ellipse cx={130 + look * 2.2} cy="131" rx="5" ry="6.4" fill={DARK} />
            <ellipse cx={170 + look * 2.2} cy="131" rx="5" ry="6.4" fill={DARK} />
          </g>
          {who === 'elder' && <path fill="none" stroke="#4A5568" strokeWidth="2.6" d="M117 131a13 13 0 1 0 26 0a13 13 0 1 0-26 0M157 131a13 13 0 1 0 26 0a13 13 0 1 0-26 0M143 129h14" />}
          <path fill="none" stroke={c.shade} strokeWidth="2.6" strokeLinecap="round" d="M150 139q-4 9 2 11" />
          {who === 'derek' && (
            <g fill={c.hair} opacity=".88">
              <path d="M133 156Q150 147 167 156Q150 153 133 156Z" />
              <path d="M139 174Q150 181 161 174Q160 187 150 188Q140 187 139 174Z" />
            </g>
          )}
          {talk
            ? <ellipse className="cast-talk" cx="150" cy="164" rx="9.5" ry="7" fill={c.mouth} />
            : <path fill="none" stroke={c.mouth} strokeWidth="3.4" strokeLinecap="round" d={MOUTH[mood] || MOUTH.happy} />}
          {(who === 'saba' || who === 'derek') && (
            <g fill={who === 'saba' ? GOLD : '#EEF2F7'}><circle cx="96" cy="145" r="2.6" /><circle cx="204" cy="145" r="2.6" /></g>
          )}
        </g>
      </g>
      <Arm side="l" deg={aL} len={isUp('l') ? upLen : ARM} wave={wave && isUp('l')} swing={walking} hold={holdL} gear={held} c={c} />
      <Arm side="r" deg={aR} len={think ? 41 : isUp('r') ? upLen : ARM} wave={wave && isUp('r')} swing={walking} hold={hold} gear={held} c={c} />
      {/* the age is pinned on last, so no arm covers it */}
      {tag && age && (
        <g transform="rotate(-4 150 238)">
          <circle cx="182" cy="210" r="14.5" fill="#FEC941" stroke="#FFFFFF" strokeWidth="2.6" />
          <text x="182" y="215.2" textAnchor="middle" fontFamily="'Inter', system-ui, sans-serif" fontSize="14.5" fontWeight="800" fill={DARK}>{age}</text>
        </g>
      )}
      </g>
    </>
  )
}

/* A whole character. `h` is the height in slide pixels.
   Poses: raise ('l', 'r' or 'both'), wave, high, hold and holdL ('weight',
   'bill', 'note', 'phone', 'mic', 'book', 'card', 'glass', 'bag'), mood
   ('happy', 'calm', 'worried', 'sad'), tilt (degrees the head leans), look
   (-1 left, 1 right), l / r to set an arm's angle by hand, and walking.
   Extras: tag (a name sticker), age (a number pinned to it), and kit with
   gear (an apron and a backpack, plus whatever the hands hold, that go on
   and come off together). */
export function Person({ who, h = 260, style, ...pose }) {
  return (
    <svg className="cast" viewBox={`0 38 300 ${VIEW_H}`} width={Math.round(h * 300 / VIEW_H)} height={h} aria-hidden="true" style={{ display: 'block', flex: 'none', overflow: 'visible', ...style }}>
      <Figure who={who} {...pose} />
    </svg>
  )
}

/* Head and shoulders with a microphone: whoever is speaking, in the corner
   of a slide. `w` is the width in slide pixels. */
const BUST = [70, 46, 160, 244]
export function Bust({ who, w = 62, style }) {
  return (
    <svg className="cast" viewBox={BUST.join(' ')} width={w} height={Math.round(w * BUST[3] / BUST[2])} aria-hidden="true" style={{ display: 'block', flex: 'none', overflow: 'hidden', ...style }}>
      {/* mirrored, so the microphone sits on the right of the picture */}
      <g transform="translate(300 0) scale(-1 1)"><Figure who={who} hold="mic" shadow={false} talk mirror /></g>
    </svg>
  )
}

/* Just the head, in a circle: for name tags. */
export function Face({ who, size = 44, bg = '#E6F2F7', ring, mood, style }) {
  return (
    <span aria-hidden="true" style={{ width: size, height: size, borderRadius: '50%', overflow: 'hidden', background: bg, display: 'block', flex: 'none', boxShadow: ring ? `0 0 0 ${Math.max(2, size / 22)}px ${ring}` : undefined, ...style }}>
      <svg className="cast cast-still" viewBox="66 44 168 168" width={size} height={size} style={{ display: 'block' }}>
        <Figure who={who} mood={mood} shadow={false} />
      </svg>
    </span>
  )
}

/* A plain person shape, for counting people: five of five, none of five. */
export function Peep({ size = 40, color = '#0078B3' }) {
  return (
    <svg width={size} height={Math.round(size * 1.5)} viewBox="0 0 40 60" aria-hidden="true" style={{ display: 'block', flex: 'none' }}>
      <circle cx="20" cy="12" r="11" fill={color} />
      <path fill={color} d="M5 58V41C5 30 11 25 20 25S35 30 35 41V58C35 59 34 60 33 60H7C6 60 5 59 5 58Z" />
    </svg>
  )
}
