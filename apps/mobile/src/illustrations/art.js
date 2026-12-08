// Ilustrasi vektor LokaCerita sebagai string SVG (dirender dengan <SvgXml> dari react-native-svg).
// Semua digambar ulang sendiri: bangunan, awan mega mendung, kawung, tumpal, gunungan, siluet wayang.

const CL = 'M18 62C6 62 4 48 15 45C10 32 27 25 35 32C39 17 61 15 67 28C73 12 98 15 99 30C110 21 129 28 124 41C139 41 143 58 130 62Z';
const sc = (k) => `translate(75 62) scale(${k}) translate(-75 -62)`;
export const megaL = (x, y, w, o = 1) =>
  `<g transform="translate(${x} ${y}) scale(${w / 150})" opacity="${o}"><path d="${CL}" fill="#C9765F" opacity=".55"/><path d="${CL}" fill="#E3A07E" opacity=".6" transform="${sc(0.78)}"/><path d="${CL}" fill="#F3C79C" opacity=".7" transform="${sc(0.56)}"/><path d="${CL}" fill="#F8E2BE" transform="${sc(0.34)}"/></g>`;
const G = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;

const DEFS = '<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7D9A6"/><stop offset=".55" stop-color="#EDB27E"/><stop offset="1" stop-color="#D9895E"/></linearGradient><linearGradient id="wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFF7EA"/><stop offset="1" stop-color="#EAD6BC"/></linearGradient></defs>';

const TREE = '<rect x="27" y="44" width="6" height="34" fill="#5B4632"/><circle cx="30" cy="30" r="22" fill="#56632F"/><circle cx="18" cy="38" r="13" fill="#4A5528"/><circle cx="42" cy="36" r="14" fill="#65733A"/><circle cx="30" cy="20" r="12" fill="#6E7D41"/>';
const SATE = '<rect x="20" y="164" width="300" height="66" fill="url(#wall)"/><path d="M10 166H330L312 150H28Z" fill="#6E4A44"/><g fill="#A88A78"><rect x="36" y="180" width="10" height="26" rx="5"/><rect x="58" y="180" width="10" height="26" rx="5"/><rect x="80" y="180" width="10" height="26" rx="5"/><rect x="102" y="180" width="10" height="26" rx="5"/><rect x="124" y="180" width="10" height="26" rx="5"/><rect x="206" y="180" width="10" height="26" rx="5"/><rect x="228" y="180" width="10" height="26" rx="5"/><rect x="250" y="180" width="10" height="26" rx="5"/><rect x="272" y="180" width="10" height="26" rx="5"/><rect x="294" y="180" width="10" height="26" rx="5"/></g><rect x="138" y="126" width="64" height="104" fill="#FFF7EA"/><rect x="160" y="182" width="20" height="48" rx="10" fill="#8E6E5E"/><path d="M130 128H210L196 112H144Z" fill="#5E3E38"/><rect x="152" y="88" width="36" height="26" fill="#FFF7EA"/><path d="M144 90H196L184 76H156Z" fill="#5E3E38"/><rect x="160" y="62" width="20" height="16" fill="#FFF7EA"/><path d="M154 64H186L176 52H164Z" fill="#5E3E38"/><path d="M160 54H180L170 40Z" fill="#4E2E28"/><path d="M169 42H171V0H169Z" fill="#4E2E28"/><g fill="#4E2E28"><circle cx="170" cy="32" r="3"/><circle cx="170" cy="24" r="3"/><circle cx="170" cy="16" r="3"/><circle cx="170" cy="8" r="2.4"/></g>';
const MERDEKA = '<rect x="10" y="60" width="320" height="120" fill="url(#wall)"/><rect x="110" y="24" width="120" height="156" fill="#FFF7EA"/><rect x="104" y="18" width="132" height="9" fill="#6E4A44"/><rect x="4" y="54" width="332" height="8" fill="#6E4A44"/><g fill="#E0CDB2"><rect x="124" y="38" width="11" height="140"/><rect x="146" y="38" width="11" height="140"/><rect x="168" y="38" width="11" height="140"/><rect x="190" y="38" width="11" height="140"/><rect x="212" y="38" width="11" height="140"/></g><g fill="#8E6E5E"><rect x="28" y="78" width="20" height="32" rx="2"/><rect x="62" y="78" width="20" height="32" rx="2"/><rect x="258" y="78" width="20" height="32" rx="2"/><rect x="292" y="78" width="20" height="32" rx="2"/><rect x="28" y="128" width="20" height="32" rx="2"/><rect x="62" y="128" width="20" height="32" rx="2"/><rect x="258" y="128" width="20" height="32" rx="2"/><rect x="292" y="128" width="20" height="32" rx="2"/></g>';
const NOL = '<rect x="4" y="88" width="72" height="22" rx="3" fill="#E0CDB2"/><path d="M14 88V28Q14 14 28 10H52Q66 14 66 28V88Z" fill="#FFF7EA" stroke="#A88A78" stroke-width="2"/><text x="40" y="70" text-anchor="middle" font-family="CormorantGaramond_700Bold" font-size="36" fill="#7B1E2B">0</text><text x="40" y="38" text-anchor="middle" font-family="AlegreyaSans_700Bold" font-size="9" fill="#6E4A44">KM</text>';
const BRAGA = '<path d="M0 10H110V170H0Z" fill="#FFF7EA"/><path d="M110 40H210V170H110Z" fill="#F0E2CC"/><path d="M210 20H300V170H210Z" fill="#FFF7EA"/><path d="M300 50H380V170H300Z" fill="#EADAC2"/><path d="M0 4H116V14H0ZM210 14H306V24H210Z" fill="#6E4A44"/><g fill="#8E6E5E"><rect x="18" y="34" width="22" height="34" rx="11"/><rect x="60" y="34" width="22" height="34" rx="11"/><rect x="130" y="60" width="20" height="30" rx="2"/><rect x="172" y="60" width="20" height="30" rx="2"/><rect x="228" y="44" width="20" height="32" rx="10"/><rect x="266" y="44" width="20" height="32" rx="10"/></g><g fill="#7B1E2B"><path d="M8 104H102L94 120H16Z"/><path d="M218 104H292L284 120H226Z"/></g><g fill="#5E3E38"><rect x="18" y="122" width="76" height="48"/><rect x="128" y="112" width="66" height="58"/><rect x="228" y="122" width="56" height="48"/></g><g fill="#F3C565"><circle cx="118" cy="86" r="7"/><circle cx="206" cy="86" r="7"/></g>';
// Aula Barat ITB: atap bertingkat melengkung khas Maclaine Pont
const AULA = '<rect x="30" y="120" width="280" height="60" fill="url(#wall)"/><g fill="#8E6E5E"><rect x="50" y="134" width="16" height="30" rx="2"/><rect x="80" y="134" width="16" height="30" rx="2"/><rect x="110" y="134" width="16" height="30" rx="2"/><rect x="214" y="134" width="16" height="30" rx="2"/><rect x="244" y="134" width="16" height="30" rx="2"/><rect x="274" y="134" width="16" height="30" rx="2"/></g><rect x="150" y="128" width="40" height="52" rx="20" fill="#5E3E38"/><path d="M14 124Q90 104 170 74Q250 104 326 124L318 112Q248 96 170 58Q92 96 22 112Z" fill="#5E3E38"/><path d="M40 104Q104 88 170 50Q236 88 300 104L290 92Q232 80 170 34Q108 80 50 92Z" fill="#4E2E28"/><path d="M110 70Q140 52 170 20Q200 52 230 70L222 62Q196 46 170 8Q144 46 118 62Z" fill="#6E4A44"/>';

function scene(id) {
  switch (id) {
    case 'sate':
      return `<rect width="400" height="300" fill="url(#dusk)"/><circle cx="292" cy="96" r="38" fill="#FBE6C2" opacity=".9"/>${megaL(10, 26, 140)}${megaL(250, 12, 120)}<path d="M0 196Q80 150 170 176T400 160V300H0Z" fill="#B67A5A" opacity=".45"/>${G(40, 70, 320 / 340, SATE)}${G(-4, 168, 70 / 60, TREE)}${G(338, 164, 66 / 60, TREE)}<rect y="262" width="400" height="38" fill="#A5865F"/>`;
    case 'gedung-merdeka':
      return `<rect width="400" height="300" fill="url(#dusk)"/>${megaL(250, 20, 130)}${megaL(10, 40, 100)}${G(30, 96, 1, MERDEKA)}<path d="M200 72H226L222 79L226 86H200Z" fill="#A3301C"/><path d="M200 86H226L222 93L226 100H200Z" fill="#FFF7EA"/><rect x="199" y="60" width="2" height="40" fill="#4E2E28"/>${G(-8, 168, 64 / 60, TREE)}${G(348, 170, 1, TREE)}<rect y="270" width="400" height="30" fill="#8E7856"/>`;
    case 'braga':
      return `<rect width="400" height="300" fill="url(#dusk)"/>${megaL(240, 14, 140)}${G(10, 72, 1, BRAGA)}<rect y="240" width="400" height="60" fill="#8E7856"/>`;
    case 'aula-barat-itb':
      return `<rect width="400" height="300" fill="url(#dusk)"/>${megaL(260, 20, 120)}${megaL(-10, 50, 100)}${G(30, 80, 1, AULA)}${G(-6, 176, 62 / 60, TREE)}${G(344, 172, 64 / 60, TREE)}<rect y="262" width="400" height="38" fill="#7E8A55"/>`;
    case 'km-0':
    default:
      return `<rect width="400" height="300" fill="url(#dusk)"/>${megaL(210, 18, 150)}<rect x="190" y="104" width="220" height="140" fill="url(#wall)"/><rect x="184" y="98" width="226" height="9" fill="#6E4A44"/><g fill="#8E6E5E"><rect x="212" y="120" width="18" height="30" rx="9"/><rect x="248" y="120" width="18" height="30" rx="9"/><rect x="284" y="120" width="18" height="30" rx="9"/><rect x="320" y="120" width="18" height="30" rx="9"/><rect x="356" y="120" width="18" height="30" rx="9"/><rect x="212" y="172" width="18" height="30" rx="2"/><rect x="248" y="172" width="18" height="30" rx="2"/><rect x="284" y="172" width="18" height="30" rx="2"/><rect x="320" y="172" width="18" height="30" rx="2"/></g>${G(10, 64, 2.5, TREE)}<rect y="240" width="400" height="60" fill="#A5865F"/>${G(150, 140, 0.96, NOL)}`;
  }
}

// Ilustrasi suatu lokasi. align: 'xMidYMid' (tengah) atau 'xMidYMax' (rata bawah)
export const sceneXml = (id, align = 'xMidYMid') =>
  `<svg viewBox="0 0 400 300" preserveAspectRatio="${align} slice">${DEFS}${scene(id)}</svg>`;

// Pemandangan sambutan: senja Bandung dengan Gedung Sate, Gedung Merdeka dan tugu Km 0
export const welcomeXml = `<svg viewBox="0 70 320 400" preserveAspectRatio="xMidYMax slice">${DEFS}<rect width="320" height="470" fill="url(#dusk)"/><circle cx="236" cy="190" r="40" fill="#FBE6C2"/>${megaL(-20, 170, 130)}${megaL(226, 138, 110)}<path d="M0 300Q80 250 170 274T320 262V470H0Z" fill="#B67A5A" opacity=".5"/>${G(-60, 262, 210 / 340, MERDEKA)}${G(40, 218, 250 / 340, SATE)}${G(250, 300, 80 / 60, TREE)}${G(-20, 330, 70 / 60, TREE)}${G(26, 350, 56 / 80, NOL)}<path d="M-20 470C40 410 120 430 180 410S280 380 340 396V470Z" fill="#4E1019"/><path d="M-20 470C40 410 120 430 180 410S280 380 340 396" fill="none" stroke="#E0B25C" stroke-width="1.5" opacity=".7"/></svg>`;

export const logoXml = `<svg viewBox="0 0 120 120"><rect width="120" height="120" rx="28" fill="#7B1E2B"/><rect x="5" y="5" width="110" height="110" rx="24" fill="none" stroke="#E0B25C" stroke-width="1.2" stroke-dasharray="2.5 3" opacity=".7"/><circle cx="84" cy="34" r="11" fill="#E0B25C"/><rect x="59" y="18" width="2" height="18" fill="#F2E7D3"/><g fill="#F2E7D3"><circle cx="60" cy="22" r="2.2"/><circle cx="60" cy="27" r="2.2"/><circle cx="60" cy="32" r="2.2"/><path d="M53 42H67L60 35Z"/><rect x="55" y="41.5" width="10" height="7"/><path d="M48 54H72L67 48H53Z"/><rect x="30" y="56" width="16" height="12"/><path d="M28 57H48L44 52H32Z"/><rect x="74" y="56" width="16" height="12"/><path d="M72 57H92L88 52H76Z"/><rect x="46" y="53.5" width="28" height="15"/><path d="M18 74Q39 66 60 74V96Q39 88 18 96Z"/></g><path d="M102 74Q81 66 60 74V96Q81 88 102 96Z" fill="#E7D6B8"/><path d="M59.2 74H60.8V96H59.2Z" fill="#7B1E2B"/><path d="M26 79Q40 74 53 79M26 85Q40 80 53 85M67 79Q80 74 94 79M67 85Q80 80 94 85" fill="none" stroke="#B0603F" stroke-width="1.3" opacity=".7"/></svg>`;

// Motif kawung di sudut layar, memudar ke tengah
export function kawungCornerXml(size, corner, color, maxOp) {
  const ox = corner === 'tr' ? size : 0;
  const oy = corner === 'tr' ? 0 : size;
  let g = '';
  for (let gx = 0; gx < size; gx += 40) {
    for (let gy = 0; gy < size; gy += 40) {
      const cx = gx + 20, cy = gy + 20;
      const d = Math.hypot(cx - ox, cy - oy) / (size * 0.7);
      if (d >= 1) continue;
      g += `<g fill="none" stroke="${color}" stroke-width="1.2" stroke-opacity="${(maxOp * (1 - d)).toFixed(3)}"><ellipse cx="${cx}" cy="${cy - 10.5}" rx="5.5" ry="8.5"/><ellipse cx="${cx}" cy="${cy + 10.5}" rx="5.5" ry="8.5"/><ellipse cx="${cx - 10.5}" cy="${cy}" rx="8.5" ry="5.5"/><ellipse cx="${cx + 10.5}" cy="${cy}" rx="8.5" ry="5.5"/><circle cx="${cx}" cy="${cy}" r="1.6"/></g>`;
    }
  }
  return `<svg viewBox="0 0 ${size} ${size}">${g}</svg>`;
}

// Rumbai tirai panggung wayang
export const fringeXml = (() => {
  let fr = '', tas = '', dots = '', beads = '';
  for (let x = 0; x < 400; x += 19) {
    fr += `M${x} 12Q${x + 9.5} 30 ${x + 19} 12`;
    tas += `<rect x="${x + 8.9}" y="21" width="1.2" height="13" fill="#3A1A10"/>`;
    dots += `<circle cx="${x + 9.5}" cy="36" r="2.4"/>`;
    beads += `<circle cx="${x}" cy="14" r="1.6"/>`;
  }
  return `<svg viewBox="0 0 400 40" preserveAspectRatio="xMinYMin slice"><rect width="400" height="13" fill="#1E0C08"/><path d="${fr}V0H0Z" fill="#1E0C08"/>${tas}<g fill="#2A120C">${dots}</g><g fill="#C49A3C" opacity=".8">${beads}</g></svg>`;
})();

const GUN_SHAPE = 'M50 2C62 20 92 52 94 86C95 104 88 118 80 124H20C12 118 5 104 6 86C8 52 38 20 50 2Z';
// Siluet gunungan berukir (lubang ukiran memakai mask)
export const gununganXml = (color = '#1E0C08') => `<svg viewBox="0 0 100 140"><defs><mask id="h" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="140"><rect width="100" height="140" fill="#fff"/><g fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round"><path d="M50 108V30M50 92C40 85 30 87 24 95M50 92C60 85 70 87 76 95M50 72C41 64 31 64 25 71M50 72C59 64 69 64 75 71M50 54C43 47 36 47 32 52M50 54C57 47 64 47 68 52"/></g><g fill="#000"><circle cx="24" cy="95" r="3.2"/><circle cx="76" cy="95" r="3.2"/><circle cx="25" cy="71" r="3"/><circle cx="75" cy="71" r="3"/><circle cx="32" cy="52" r="2.6"/><circle cx="68" cy="52" r="2.6"/><circle cx="50" cy="24" r="3"/><path d="M44 138V126a6 6 0 0 1 12 0V138Z"/></g></mask></defs><g mask="url(#h)" fill="${color}"><path d="${GUN_SHAPE}"/><path d="M30 140V118H70V140Z"/><path d="M26 119H74L66 110H34Z"/></g></svg>`;

export const gununganGarisXml = (color = '#E0B25C') => `<svg viewBox="0 0 100 140"><g fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"><path d="${GUN_SHAPE}"/><path d="M50 118V24M50 92C40 86 30 88 24 96M50 92C60 86 70 88 76 96M50 72C40 64 30 64 24 72M50 72C60 64 70 64 76 72M50 54C42 46 34 46 30 52M50 54C58 46 66 46 70 52"/><path d="M30 138V120H70V138"/></g></svg>`;

// Siluet tokoh wayang ksatria
export const wayangXml = (color = '#1E0C08') => `<svg viewBox="0 0 130 270"><defs><mask id="w" maskUnits="userSpaceOnUse" x="0" y="0" width="130" height="270"><rect width="130" height="270" fill="#fff"/><g fill="#000"><circle cx="72" cy="196" r="4"/><circle cx="86" cy="196" r="4"/><circle cx="79" cy="210" r="4"/><circle cx="65" cy="222" r="3.4"/><circle cx="93" cy="222" r="3.4"/><circle cx="79" cy="232" r="3"/><circle cx="78" cy="112" r="3"/><circle cx="86" cy="124" r="2.4"/><circle cx="80" cy="24" r="2.6"/><circle cx="90" cy="15" r="2.2"/><circle cx="92" cy="36" r="2.2"/><path d="M64 150H100V155H64Z"/></g></mask></defs><g mask="url(#w)" fill="${color}"><path d="M14 60L40 52L46 44C48 30 58 20 70 18C82 6 94 0 104 4C96 10 92 18 94 26C104 28 108 38 102 46C97 52 88 55 84 60L82 72C94 76 100 82 100 92L98 140C102 150 106 160 110 176L118 240H38L48 176C52 160 56 150 60 140L58 92C58 84 62 78 66 74L60 70L46 66L40 64L34 61Z"/></g><g fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round"><path d="M66 82L38 128L44 178" stroke-width="5"/><path d="M94 84L116 130L108 180" stroke-width="5"/><path d="M44 178L28 266M108 180L122 266M78 18V266" stroke-width="1.4"/></g><g fill="${color}"><ellipse cx="44" cy="181" rx="4" ry="6"/><ellipse cx="108" cy="183" rx="4" ry="6"/></g></svg>`;

// Cincin kelopak (kawung) untuk stempel dan avatar
export const petalRing = (r, n, color, rx = 3.4, ry = 5.6) => {
  let p = '';
  for (let i = 0; i < n; i++) p += `<ellipse cx="100" cy="${100 - r}" rx="${rx}" ry="${ry}" fill="${color}" transform="rotate(${(i * 360) / n} 100 100)"/>`;
  return p;
};

// Stempel lokasi untuk layar Hasil Kuis
export function stampXml(label, locationId) {
  const word = (label || '').toUpperCase().slice(0, 16);
  let letters = '';
  const n = word.length;
  [...word].forEach((ch, i) => {
    const a = n > 1 ? -58 + i * (116 / (n - 1)) : 0;
    letters += `<text x="100" y="47" text-anchor="middle" transform="rotate(${a.toFixed(1)} 100 100)" font-family="Cinzel_700Bold" font-size="12" fill="#7B1E2B">${ch}</text>`;
  });
  return `<svg viewBox="0 0 200 200">${DEFS}<defs><clipPath id="c"><circle cx="100" cy="112" r="34"/></clipPath></defs><circle cx="100" cy="100" r="96" fill="#4E1019"/>${petalRing(87, 20, '#E0B25C')}<circle cx="100" cy="100" r="78" fill="#FAF4E8"/><circle cx="100" cy="100" r="70" fill="none" stroke="#B0603F" stroke-width="2" stroke-dasharray="3 4"/>${letters}<g clip-path="url(#c)"><g transform="translate(46 72) scale(0.27)">${scene(locationId)}</g></g><circle cx="100" cy="112" r="34" fill="none" stroke="#B0603F" stroke-width="1.5"/><text x="100" y="162" text-anchor="middle" font-family="Cinzel_700Bold" font-size="8.5" letter-spacing="1.5" fill="#6B5E52">BANDUNG ${new Date().getFullYear()}</text></svg>`;
}

// Segel lilin merah (di gulungan cerita)
export const sealXml = '<svg viewBox="0 0 60 60"><g fill="#9C2228"><circle cx="30" cy="30" r="24"/><circle cx="30" cy="6.5" r="5"/><circle cx="46.6" cy="13.4" r="5"/><circle cx="53.5" cy="30" r="5"/><circle cx="46.6" cy="46.6" r="5"/><circle cx="30" cy="53.5" r="5"/><circle cx="13.4" cy="46.6" r="5"/><circle cx="6.5" cy="30" r="5"/><circle cx="13.4" cy="13.4" r="5"/></g><circle cx="30" cy="30" r="17" fill="#7E1A20" stroke="#C2454A" stroke-width="1.5"/><path d="M19 33Q24.5 30.5 30 33V41Q24.5 38.5 19 41ZM41 33Q35.5 30.5 30 33V41Q35.5 38.5 41 41Z" fill="#E7A39A"/><path d="M27 29H33L30 25Z M28 29h4v4h-4z" fill="#E7A39A"/><path d="M29.4 18H30.6V25H29.4Z" fill="#E7A39A"/></svg>';
