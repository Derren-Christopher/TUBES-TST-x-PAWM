// Maskot "Si Loka": buku kota berblangkon. Ekspresi: senang, lambai, mikir, sedih, sorak.
const INK = '#2B1D18';
const ARM = '#5E1520';

function arms(mood) {
  const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#F2E7D3" stroke="${ARM}" stroke-width="1.2"/>`;
  const arm = (d) => `<path d="${d}" fill="none" stroke="${ARM}" stroke-width="6" stroke-linecap="round"/>`;
  const leftDown = arm('M28 88 Q19 94 19 103') + hand(19, 105);
  const rightDown = arm('M86 88 Q95 94 95 103') + hand(95, 105);
  switch (mood) {
    case 'lambai':
      return leftDown + arm('M86 86 Q99 78 101 63') + hand(101, 59)
        + '<path d="M108 50q4 4 2 9M113 45q6 6 3 14" fill="none" stroke="#E0B25C" stroke-width="2" stroke-linecap="round"/>';
    case 'mikir':
      return leftDown + arm('M86 92 Q84 101 74 97') + hand(72, 95);
    case 'sedih':
      return arm('M28 90 Q23 100 25 110') + hand(25, 112) + arm('M86 90 Q91 100 89 110') + hand(89, 112);
    case 'sorak':
      return arm('M28 86 Q15 76 15 61') + hand(15, 57) + arm('M86 86 Q99 76 99 61') + hand(99, 57);
    default:
      return leftDown + rightDown;
  }
}

function face(mood) {
  const eye = (x, y = 76) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="4.2" fill="${INK}"/><circle cx="${x + 1.1}" cy="${y - 1.6}" r="1.2" fill="#FFF"/>`;
  const cheeks = '<ellipse cx="46" cy="85" rx="3.6" ry="2.2" fill="#E8907A" opacity=".8"/><ellipse cx="74" cy="85" rx="3.6" ry="2.2" fill="#E8907A" opacity=".8"/>';
  const line = (d, w = 2) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
  switch (mood) {
    case 'mikir':
      return eye(53, 74.5) + eye(69, 74.5) + line('M64 69Q68 66 72 68', 1.6) + line('M57 87Q60 86 63 87') + cheeks;
    case 'sedih':
      return eye(52, 77) + eye(68, 77) + line('M47.5 72.5L55 70', 1.6) + line('M72.5 72.5L65 70', 1.6)
        + line('M55 88.5Q60 84 65 88.5') + '<path d="M48.5 82q-2.6 4.2 0 5.6q2.6-1.4 0-5.6z" fill="#8CC6EE"/>';
    case 'sorak':
      return line('M48.5 77.5Q52 72 55.5 77.5', 2.2) + line('M64.5 77.5Q68 72 71.5 77.5', 2.2)
        + '<path d="M54 83Q60 93 66 83Z" fill="#4E1019"/><path d="M57 88Q60 90.5 63 88" fill="#E8907A"/>' + cheeks;
    default:
      return eye(52) + eye(68) + line('M55 84Q60 89 65 84') + cheeks;
  }
}

const star = (x, y, s) => `<path d="M${x} ${y - s}L${x + s * 0.3} ${y - s * 0.3}L${x + s} ${y}L${x + s * 0.3} ${y + s * 0.3}L${x} ${y + s}L${x - s * 0.3} ${y + s * 0.3}L${x - s} ${y}L${x - s * 0.3} ${y - s * 0.3}Z" fill="#E0B25C"/>`;

export function mascotXml(mood = 'senang') {
  const extra = mood === 'mikir'
    ? '<text x="98" y="34" font-size="22" font-weight="700" font-family="serif" fill="#E0B25C">?</text>'
    : mood === 'sorak' ? star(14, 30, 6) + star(104, 26, 5) + star(108, 44, 3) : '';
  return `<svg viewBox="0 0 120 150">
<ellipse cx="60" cy="142" rx="28" ry="4" fill="#1E0C08" opacity=".18"/>
<rect x="46" y="117" width="8" height="17" rx="3" fill="#6A1B27"/><rect x="66" y="117" width="8" height="17" rx="3" fill="#6A1B27"/>
<ellipse cx="49" cy="135" rx="7.5" ry="4" fill="#5A3A24" stroke="#8A6040" stroke-width=".8"/><ellipse cx="71" cy="135" rx="7.5" ry="4" fill="#5A3A24" stroke="#8A6040" stroke-width=".8"/>
<rect x="34" y="44" width="60" height="78" rx="7" fill="#F2E7D3" stroke="#C9A574"/>
<path d="M91 52V116M88 50V118" stroke="#D8BE8C" stroke-width=".9"/>
<rect x="26" y="40" width="62" height="80" rx="8" fill="#7B1E2B"/>
<rect x="26" y="40" width="9" height="80" rx="4" fill="#5E1520"/>
<rect x="38" y="46" width="45" height="68" rx="5" fill="none" stroke="#E0B25C" stroke-width="1.2" stroke-dasharray="2.5 2.5" opacity=".8"/>
${arms(mood)}
<rect x="39" y="60" width="42" height="36" rx="10" fill="#FAF4E8" stroke="#E0B25C" stroke-width="1.5"/>
${face(mood)}
<path d="M60 101L64 106L60 111L56 106Z" fill="#E0B25C"/>
<circle cx="92" cy="37" r="6.5" fill="#3B2418"/><circle cx="90" cy="35" r="1.6" fill="#E0B25C" opacity=".7"/>
<path d="M23 46C23 25 39 16 57 16C75 16 91 25 91 46Z" fill="#3B2418"/>
<path d="M45 21L41 41M57 18V40M69 21L73 41" stroke="#5A3A24" stroke-width="1.6"/>
<g fill="#E0B25C" opacity=".85"><circle cx="34" cy="34" r="1.3"/><circle cx="50" cy="27" r="1.3"/><circle cx="64" cy="27" r="1.3"/><circle cx="80" cy="33" r="1.3"/><circle cx="51" cy="35" r="1.1"/><circle cx="63" cy="35" r="1.1"/></g>
<path d="M23 42C39 37 75 37 91 42L91 47.5C75 42.5 39 42.5 23 47.5Z" fill="#E0B25C"/>
<path d="M30 44.2H84" stroke="#A9792E" stroke-width=".8" stroke-dasharray="1.5 2"/>
${extra}
</svg>`;
}
