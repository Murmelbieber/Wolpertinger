// Wolpertinger-Profilbild aus kombinierbaren Teilen: Hasen-Grundform, Fellfarbe, Geweih, Reißzähne.
// Gespeichert wird nur ein kurzer Code (vier Ziffern/Buchstaben), z. B. "0012". Neue Teile immer nur ANHÄNGEN,
// damit gespeicherte Profile und Links von Freunden gleich aussehen.
{
const O='#1d1d3a';           // Umriss
const SNOUT='#f1dcc0', PINK='#f2a7b8', HORN='#ead6a8';
// Spiegeln an der Mittelachse: Ohren, Geweih und Zähne werden nur für die linke Seite gezeichnet
const both=s=>s+`<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
const ell=(cx,cy,rx,ry,fill,sw=5)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${O}" stroke-width="${sw}"/>`;

// Grundformen: Ohren (hinter dem Kopf) und Kopf. Gesicht sitzt bei allen an derselben Stelle.
const FORMS=[
 // Feldhase: hohe, schmale Ohren
 {ears:c=>both(`<path d="M80 86 C66 58 62 24 70 4 C88 16 98 48 96 82 Z" fill="${c}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M82 76 C74 56 72 34 75 18 C86 30 90 52 90 74 Z" fill="${PINK}"/>`),
  head:c=>ell(100,124,54,46,c)},
 // Schneehase: kurze, runde Ohren und runder Kopf
 {ears:c=>both(`<path d="M76 88 C58 70 52 40 62 26 C82 30 96 58 96 84 Z" fill="${c}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M78 78 C68 64 64 48 68 38 C80 44 88 60 88 76 Z" fill="${PINK}"/>`),
  head:c=>ell(100,124,56,50,c)},
 // Widder: Schlappohren hängen seitlich herunter
 {ears:c=>both(`<path d="M70 96 C46 92 30 110 30 140 C30 160 38 172 48 170 C58 168 60 150 62 136 C64 120 72 108 80 100 Z" fill="${c}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M58 112 C44 116 38 132 40 152 C44 158 50 152 52 140 C54 126 58 118 64 110 Z" fill="${PINK}"/>`),
  head:c=>ell(100,124,54,46,c)},
 // Zwergkaninchen: großer runder Kopf, kleine Ohren
 {ears:c=>both(`<path d="M80 84 C72 66 70 46 76 32 C88 40 96 60 94 82 Z" fill="${c}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M82 76 C78 64 77 52 79 44 C86 50 89 62 89 74 Z" fill="${PINK}"/>`),
  head:c=>ell(100,124,62,52,c)},
 // Wuschel: Feldhasen-Ohren und Fellbüschel an den Backen
 {ears:c=>both(`<path d="M80 86 C66 58 62 24 70 4 C88 16 98 48 96 82 Z" fill="${c}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M82 76 C74 56 72 34 75 18 C86 30 90 52 90 74 Z" fill="${PINK}"/>`),
  head:c=>both(`<path d="M56 112 L34 112 L48 124 L30 134 L50 140 L38 154 L60 150 Z" fill="${c}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`)+ell(100,124,54,46,c)+`<path d="M86 80 L94 64 L100 80 L108 66 L112 82" fill="${c}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`},
];
// Fellfarben
const FUR=['#b07a4a','#8f8780','#efeae2','#c7642e','#4a3c36','#6f97d6'];
// Geweihe und Hörner (Breite des Umrisses doppelt: dunkler Rand, helle Füllung)
const line=(d,w=10)=>`<path d="${d}" fill="none" stroke="${O}" stroke-width="${w+10}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${HORN}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ANTLERS=[
 ()=>'',
 // Rehbock: kleine Gabel
 ()=>both(line('M78 86 C72 70 68 58 66 40 M68 56 C60 52 56 46 54 36',8)),
 // Hirsch: großes, verzweigtes Geweih
 ()=>both(line('M76 88 C62 66 46 50 20 38 M50 54 C50 38 46 28 38 16 M34 46 C24 48 14 46 4 38 M62 70 C54 64 46 64 36 66',8)),
 // Elch: breite Schaufeln
 ()=>both(`<path d="M76 88 C70 76 62 70 52 68 C40 66 24 64 12 54 L8 40 L16 46 L14 30 L24 40 L26 24 L34 38 L40 24 L44 40 L52 30 L54 46 C60 52 70 60 80 80 Z" fill="${HORN}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`),
 // Steinbock: lange, nach hinten gebogene Hörner mit Wülsten
 ()=>both(line('M82 86 C72 50 56 26 30 20 C22 18 14 22 12 30',12)+`<path d="M74 60 l10 -4 M66 46 l9 -6 M56 35 l7 -8 M44 27 l4 -9" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`),
 // Einhorn: ein gedrehtes Horn in der Mitte
 ()=>`<path d="M88 84 L100 14 L112 84 Z" fill="${HORN}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M92 68 L108 62 M95 50 L106 45 M97 34 L104 30" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`,
];
const tooth=d=>`<path d="${d}" fill="#fff" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>`;
// Reißzähne (vor dem Mund)
const FRONT=[5];  // Teile, die vor den Ohren liegen (Einhorn)
const FANGS=[
 ()=>'',
 // Hasenzähne vorne
 ()=>`<rect x="91" y="141" width="8.5" height="13" rx="2" fill="#fff" stroke="${O}" stroke-width="3.5"/><rect x="100.5" y="141" width="8.5" height="13" rx="2" fill="#fff" stroke="${O}" stroke-width="3.5"/>`,
 // Fangzähne: kurz und spitz
 ()=>both(tooth('M84 143 L88 158 L92 144 Z')),
 // Säbelzähne: lang, bis unters Kinn
 ()=>both(tooth('M83 142 C82 156 84 170 90 182 C92 168 93 154 93 144 Z')),
 // Hauer: wie beim Keiler seitlich nach oben gebogen
 ()=>both(tooth('M80 146 C70 146 62 138 60 124 C68 130 74 134 82 138 Z')),
];
// Gesicht: Schnauze, Bäckchen, Augen, Nase, Mund
const face=()=>`<ellipse cx="100" cy="140" rx="26" ry="18" fill="${SNOUT}"/>
<ellipse cx="66" cy="136" rx="9" ry="5" fill="#ff7aa8" opacity=".55"/><ellipse cx="134" cy="136" rx="9" ry="5" fill="#ff7aa8" opacity=".55"/>
<circle cx="80" cy="116" r="12" fill="#fff" stroke="${O}" stroke-width="3"/><circle cx="120" cy="116" r="12" fill="#fff" stroke="${O}" stroke-width="3"/>
<circle cx="82" cy="118" r="6.5" fill="${O}"/><circle cx="118" cy="118" r="6.5" fill="${O}"/><circle cx="80" cy="115" r="2.2" fill="#fff"/><circle cx="116" cy="115" r="2.2" fill="#fff"/>
<path d="M94 130 H106 L100 137 Z" fill="#ff6f91" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
<path d="M100 137 V142 M87 141 Q93 147 100 142 Q107 147 113 141" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`;

const N={form:FORMS.length,fur:FUR.length,ant:ANTLERS.length,fang:FANGS.length};
const DEF={form:0,fur:0,ant:2,fang:2};   // wie das App-Symbol
const KEYS=['form','fur','ant','fang'];
const clamp=(v,n,d)=>Number.isInteger(v)&&v>=0&&v<n?v:d;
// Code <-> Einstellungen. Jede Stelle ist eine Zahl in Basis 36 (also bis 36 Teile je Kategorie).
const enc=a=>KEYS.map(k=>clamp(a[k],N[k],DEF[k]).toString(36)).join('');
const dec=s=>{const o={};s=String(s||'');KEYS.forEach((k,i)=>o[k]=clamp(parseInt(s[i],36),N[k],DEF[k]));return o};
function svg(a,cls=''){
 a=dec(enc(a||DEF));const c=FUR[a.fur],f=FORMS[a.form];
 return `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${FRONT.includes(a.ant)?'':ANTLERS[a.ant]()}${f.ears(c)}${FRONT.includes(a.ant)?ANTLERS[a.ant]():''}${f.head(c)}${face()}${FANGS[a.fang]()}</svg>`;
}
const random=()=>Object.fromEntries(KEYS.map(k=>[k,Math.floor(Math.random()*N[k])]));
self.WOLP={N,DEF,KEYS,FUR,enc,dec,svg,random};
}
