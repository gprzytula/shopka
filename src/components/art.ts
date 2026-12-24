import { Fragment, h as make, type VNode } from 'preact';

/*
 * Our own pictures, for things no emoji shows well. Each is drawn on 48 × 48 and must be clear at 24 px:
 * one big shape, strong colours, at most one sign on the label. The names are saved on phones: never rename one.
 */

type V = VNode;
const h = make as (tag: string | typeof Fragment, props: object | null, ...children: V[]) => V;
const g = (...all: V[]): V => h(Fragment, null, ...all);
const p = (d: string, fill: string): V => h('path', { d, fill });
/** a line */
const l = (d: string, stroke: string, w = 2): V =>
  h('path', { d, stroke, fill: 'none', 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const c = (cx: number, cy: number, r: number, fill: string): V => h('circle', { cx, cy, r, fill });
const e = (cx: number, cy: number, rx: number, ry: number, fill: string, turn = 0): V =>
  h('ellipse', { cx, cy, rx, ry, fill, transform: `rotate(${turn} ${cx} ${cy})` });
const r = (x: number, y: number, width: number, height: number, rx: number, fill: string): V => h('rect', { x, y, width, height, rx, fill });
/** moves, scales and turns a sign drawn around 0,0 */
const at = (x: number, y: number, scale: number, what: V, turn = 0): V =>
  h('g', { transform: `translate(${x} ${y}) scale(${scale}) rotate(${turn})` }, what);
const text = (x: number, y: number, size: number, fill: string, s: string): V =>
  make('text', { x, y, fill, 'font-size': size, 'font-weight': 900, 'text-anchor': 'middle', 'font-family': 'Nunito, sans-serif' }, s) as V;

const W = '#ffffff', EDGE = '#b4c6d6', GREEN = '#43a047', DARK = '#2e7d32', RED = '#e53935', BLUE = '#1e88e5', NAVY = '#1a4f9c';
const ORANGE = '#fb8c00', YELLOW = '#ffca28', BROWN = '#8d5a34', PINK = '#ec5f94', PURPLE = '#8e44ad', TEAL = '#00a79d', BLACK = '#2b2d33';
const SHINE = 'rgba(255,255,255,.45)', SHADE = 'rgba(0,0,0,.16)';

/* ---- signs for labels, about 20 wide, around 0,0 ---- */

const leaf = (color = GREEN) => g(p('M-9 8C-10-4-2-10 10-10 10 3 4 11-9 8z', color), l('M-7 7L5-5', 'rgba(255,255,255,.7)', 1.8));
const drop = (color = BLUE) => g(p('M0-11C5-4 8 0 8 4A8 8 0 0 1-8 4C-8 0-5-4 0-11z', color), l('M-4 4a4 4 0 0 0 3 4', SHINE, 2));
const flower = (color = PINK, mid = YELLOW) => g(...[0, 72, 144, 216, 288].map((a) => at(0, 0, 1, e(0, -6, 4.2, 5.2, color), a)), c(0, 0, 3.4, mid));
const sparkle = (color = YELLOW) => p('M0-11C1.5-3 3-1.5 11 0 3 1.5 1.5 3 0 11-1.5 3-3 1.5-11 0-3-1.5-1.5-3 0-11z', color);
const snow = (color = BLUE) => l('M0-9V9M-8-4.5L8 4.5M-8 4.5L8-4.5M-3-8L0-5l3-3M-3 8L0 5l3 3', color, 2.4);
const shirt = (color: string) => p('M-4-9L-11-5-8 1-5-1V9H5V-1L8 1 11-5 4-9C2-6-2-6-4-9z', color);
const tomato = () => g(c(0, 1, 9, RED), p('M0-5L-6-8-3-10-1-8 0-12 2-8 5-9 6-6z', DARK));
const berry = () => g(p('M0 11C-7 6-10 0-9-4-7-8 7-8 9-4 10 0 7 6 0 11z', RED), p('M0-3L-8-7-3-8 0-11 3-8 8-7z', DARK), ...[[-4, 1], [3, 0], [0, 5]].map(([x, y]) => c(x, y, 1, '#ffe082')));
const olive = () => g(e(0, 0, 7, 9, '#7a9a2e', 25), c(2.5, -5, 2.3, RED));
const fish = (color = BLUE) => g(e(-1, 0, 9, 5.5, color), p('M6 0l6-5v10z', color), c(-6, -1, 1.3, W));
const wheat = (color = '#d9962b') => g(l('M0 11V-3', color, 2), ...[-6, -1, 4].flatMap((y) => [e(-3.6, y, 2.3, 4, color, -35), e(3.6, y, 2.3, 4, color, 35)]), e(0, -9, 2.3, 4, color));
const sun = (color = YELLOW, mid = '#7a4a1e') => g(...[0, 45, 90, 135].map((a) => at(0, 0, 1, e(0, 0, 3.2, 11, color), a)), c(0, 0, 5, mid));
const corn = () => g(e(0, -1, 5.5, 10, YELLOW), ...[-6, -2, 2].flatMap((y) => [c(-2, y, 1.3, '#f09a00'), c(2, y, 1.3, '#f09a00')]), p('M0 11C-8 8-9 1-7-4-4 0-2 5 0 11zM0 11C8 8 9 1 7-4 4 0 2 5 0 11z', GREEN));
const bean = (color: string) => g(...[[-5, -3, -30], [5, -2, 40], [0, 6, 0]].map(([x, y, a]) => g(e(x, y, 5.5, 3.9, color, a), e(x - 1, y - 1, 2, 1, SHINE, a))));
const bubbles = (color = '#7cc8f5') => g(c(-4, 3, 6, color), c(5, -3, 4.5, color), c(4, 6, 2.8, color), c(-6, 1, 1.7, W), c(4, -4.5, 1.3, W));
const plate = () => g(c(0, 0, 10, W), h('circle', { cx: 0, cy: 0, r: 10, fill: 'none', stroke: EDGE, 'stroke-width': 1.5 }), c(0, 0, 5.5, '#d7e6f2'));
const cow = () => g(e(-10, -4, 4, 2.6, BLACK, 25), e(10, -4, 4, 2.6, BLACK, -25), r(-7.5, -10, 15, 18, 6.5, W), p('M0-10h1a6.5 6.5 0 0 1 6.5 6.5V0C3 1 0-3 0-10z', BLACK), e(0, 5.5, 8, 5, '#ff9db0'), c(-3, 5, 1.3, '#a83a55'), c(3, 5, 1.3, '#a83a55'), c(-3.5, -3, 1.5, BLACK), c(3.8, -3.5, 1.5, W));
const heart = (color = RED) => p('M0 9C-9 3-11-2-9-6-6-10-2-9 0-5 2-9 6-10 9-6 11-2 9 3 0 9z', color);
const toilet = () => g(r(-8, -11, 6, 11, 1.5, W), p('M-9 0H9C9 6 5 8 3 8L4 12H-5L-5 8C-8 7-9 4-9 0z', W));
const tooth = () => p('M-7-8C-3-10-2-8 0-8S3-10 7-8C10-5 8 1 6 5 5 10 3 10 2 5 1 2-1 2-2 5-3 10-5 10-6 5-8 1-10-5-7-8z', W);
const face = (hair = '#7a4a1e') => g(c(0, -1, 11, hair), c(0, 1.5, 9, '#ffd9b8'), l('M-5.5 1c1 1.6 2.6 1.6 3.6 0M1.9 1c1 1.6 2.6 1.6 3.6 0', BLACK, 1.8), l('M-2.5 5.5c1.6 1.6 3.4 1.6 5 0', RED, 1.8));
const eye = (color = BLUE) => g(l('M-9-6l-2-3M-3-8l-1-4M3-8l1-4M9-6l2-3', BLACK, 2.2), p('M-13 0C-6-9 6-9 13 0 6 9-6 9-13 0z', W), l('M-13 0C-6-9 6-9 13 0', BLACK, 2.4), c(0, 0, 5.4, color), c(0, 0, 2.6, BLACK), c(-1.8, -1.8, 1.3, W));
/** a cut half of a lemon or lime */
const slice = (rind: string, flesh: string) => g(c(0, 0, 12, rind), c(0, 0, 10, '#fffde7'), ...[0, 60, 120, 180, 240, 300].map((a) => at(0, 0, .82, p('M0-1.5L4.3-8.5A10.5 10.5 0 0 0-4.3-8.5z', flesh), a)));
const coffeeBean = (color: string, dark: string) => g(e(0, 0, 6.5, 9, color), l('M0-7.5C3-3-3 3 0 7.5', dark, 2));
const goat = () => g(p('M-4-7C-5-13-9-14-12-12-9-12-8-9-8-5zM4-7C5-13 9-14 12-12 9-12 8-9 8-5z', '#8d6e63'), e(-10, -2, 5, 2.4, '#e6d5c3', -15), e(10, -2, 5, 2.4, '#e6d5c3', 15), p('M-3 8h6L0 15z', '#cbb9a6'), p('M-7-5C-6-9 6-9 7-5 7 1 5 10 0 10S-7 1-7-5z', W), c(-3.4, -2, 1.5, BLACK), c(3.4, -2, 1.5, BLACK), e(0, 7, 2.8, 1.8, '#ff9db0'));
const chilli = (color = RED) => g(p('M-10-6C-5-11 3-7 5-1 7 5 10 8 13 9 6 13-3 11-7 5-9 2-11-2-10-6z', color), l('M-8-7c-2-1-3-3-2-6', DARK, 3.4));
const bell = (color: string) => g(l('M24 13c0-5 2-8 6-9', DARK, 4.5), p('M24 13C17 8 6 11 7 23c1 11 6 21 12 21 2 0 3-1 5-1s3 1 5 1c6 0 11-10 12-21 1-12-10-15-17-10z', color), p('M24 15c-5-3-8-2-10 0 4 0 6 2 10 2s6-2 10-2c-2-2-5-3-10 0z', DARK), l('M13 21c-1 6 1 11 3 15', SHINE, 3));
const riceBowl = (color = RED) => g(p('M-10 0C-9-10 9-10 10 0z', W), p('M-12 0H12C12 7 7 11 0 11S-12 7-12 0z', color));
const seeds = (color = '#8a4b12') => g(...[[-7, 1, -25], [0, -3, 0], [7, 1, 25], [0, 7, 0]].map(([x, y, a]) => at(x, y, 1, p('M0-5.5C3-1 4 1 3.4 3 2 6-2 6-3.4 3-4 1-3-1 0-5.5z', color), a)));
const garlic = () => g(p('M-1-12h2.5C2-6 10-5 10 3 10 9 5 10 0 10S-10 9-10 3C-10-5-2-6-1-12z', W), l('M0-6V9M-2-5C-6-1-6 5-4 9M2-5C6-1 6 5 4 9', '#cdb6dd', 1.6));
const onigiri = () => g(p('M0-11C4-11 12 5 11 8 10 11-10 11-11 8-12 5-4-11 0-11z', W), r(-4.5, 2, 9, 8.3, 0, '#12402a'));
const nut = () => g(e(-1, -5, 5, 5.5, '#d09048'), e(1, 5, 5.5, 6, '#d09048'), r(-4, -3, 8, 6, 3, '#d09048'), l('M-3-6v3M1-7v3M-2 3v4M3 4v4', '#a4682a', 1.4));

/* ---- packages: (colours, sign) ---- */

/** tall bottle for drinks, oil and sauces */
const bottle = (body: string, cap: string, label: string, sign: V, scale = .6): V => g(
  p('M20 9h8v5c0 5 7 6 7 13v14a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V27c0-7 7-8 7-13z', body), r(19, 3, 10, 7, 2, cap),
  r(13, 24, 22, 15, 0, label), at(24, 31.5, scale, sign), l('M17.5 21c.5-2 2-3 3.5-4.5', SHINE, 2.2));
/** soft bottle with a pointed cap */
const squeeze = (body: string, cap: string, sign: V, scale = .8): V => g(
  p('M22 3h4l3 11H19z', cap), p('M15 14h18c3 5 4 9 4 14l-2 14a4 4 0 0 1-4 3H17a4 4 0 0 1-4-3l-2-14c0-5 1-9 4-14z', body), at(24, 29, scale, sign), l('M16 20c-1 3-1.5 5-1 9', SHINE, 2.4));
const jar = (inside: string, lid: string, sign: V, scale = .68, label = W): V => g(
  r(9, 12, 30, 33, 7, inside), r(11, 4, 26, 9, 2.5, lid), r(11, 10, 26, 3, 1, SHADE), r(9, 20, 30, 17, 0, label), at(24, 28.5, scale, sign));
const can = (color: string, sign: V, scale = .95): V => g(
  p('M8 10v29c0 7 32 7 32 0V10z', '#c3ced8'), p('M8 14v22c0 7 32 7 32 0V14c0 6-32 6-32 0z', color), e(24, 10, 16, 5, '#e6edf2'), e(24, 10, 12, 3.2, '#aebcc8'), at(24, 30, scale, sign));
const flatCan = (color: string, sign: V): V => g(p('M4 17v16c0 11 40 11 40 0V17z', color), e(24, 17, 20, 8, '#e6edf2'), e(24, 17, 15.5, 5.5, '#aebcc8'), l('M22 16h7', W, 3), at(24, 33, .75, sign));
/** drink can */
const tin = (color: string, sign: V): V => g(p('M14 6h20l3 5v28l-3 5H14l-3-5V11z', color), r(14, 3.5, 20, 4, 2, '#c3ced8'), r(14, 42, 20, 3, 1.5, '#aebcc8'), at(24, 25, .95, sign), l('M15.5 14v18', SHINE, 2.4));
const cup = (color: string, lid: string, sign: V, scale = .95): V => g(p('M9 13h30l-4 29a4 4 0 0 1-4 3H17a4 4 0 0 1-4-3z', color), p('M7 8h30l5-2-1 8H7z', lid), at(24, 29, scale, sign), l('M14 18l2.5 20', SHINE, 2.4));
/** low, wide tub */
const tub = (color: string, lid: string, sign: V, scale = .8): V => g(p('M5 19h38l-4 20a4 4 0 0 1-4 3H13a4 4 0 0 1-4-3z', color), r(2.5, 11, 43, 9, 3.5, lid), r(6, 13.5, 36, 2, 1, SHINE), at(24, 31, scale, sign));
const carton = (color: string, top: string, sign: V, scale = .85, label = W): V => g(
  p('M10 17h28v24a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z', color), p('M10 17l3-9h22l3 9z', top), r(12, 2.5, 24, 6.5, 1.5, top), r(12, 7.5, 24, 1.8, 0, SHADE), r(10, 21, 28, 19, 0, label), at(24, 30.5, scale, sign));
/** foil bag */
const bag = (color: string, sign: V, scale = 1, edge = SHADE): V => g(p('M8 4h32l-1.5 7c2.5 9 2.5 17 0 26L40 44H8l1.5-7C7 28 7 20 9.5 11z', color), p('M8 4h32l-1.3 6H9.3zM8 44h32l-1.3-6H9.3z', edge), at(24, 24, scale, sign), l('M12.5 15c-1 6-1 10 0 16', SHINE, 2.4));
/** paper bag with a folded top */
const paper = (color: string, sign: V, scale = 1.05, top = SHADE): V => g(r(9, 6, 30, 39, 2.5, color), r(9, 6, 30, 7, 2.5, top), l('M9 13h30', SHADE, 1.5), at(24, 29, scale, sign));
const box = (color: string, sign: V, scale = 1): V => g(p('M33 5l7 4v33l-7 3z', color), p('M33 5l7 4v33l-7 3z', SHADE), r(7, 5, 26, 40, 2, color), at(20, 26, scale, sign));
/** big bottle with a handle, for laundry */
const jug = (color: string, cap: string, sign: V, scale = .95): V => g(
  p('M8 22c0-6 3-9 8-9h12c8 0 12 5 12 12v15a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z', color), r(13, 3, 14, 11, 2.5, cap), l('M17 6v5M20 6v5M23 6v5', SHADE, 1.4),
  l('M31 19c3 1 4 4 4 9', W, 4), at(20, 31, scale, sign));
const spray = (color: string, head: string, sign: V, scale = .8): V => g(
  p('M12 4h16c5 0 8 2 9 6h-8v5h-9v-5h-8z', head), r(8, 5, 5, 4, 1, RED), l('M17 11c0 3-1 4-3 5', head, 2.6), p('M20 15h9c0 5 8 6 8 14v12a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V29c0-8 7-9 7-14z', color), at(25, 33, scale, sign));
/** spray can */
const aerosol = (color: string, cap: string, sign: V, scale = .85): V => g(r(17, 3, 14, 9, 3, cap), p('M13 16c0-3 3-5 6-5h10c3 0 6 2 6 5v26a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3z', color), at(24, 29, scale, sign), l('M17 18v22', SHINE, 2.4));
const tube = (color: string, cap: string, sign: V, scale = .85): V => g(r(17, 37, 14, 8, 2, cap), p('M9 5h30l-6 33H15z', color), r(8, 3, 32, 5, 1.5, SHADE), at(24, 20, scale, sign));
/** shampoo and the like */
const pump = (color: string, cap: string, sign: V, scale = .95): V => g(r(17, 4, 14, 9, 2.5, cap), r(11, 12, 26, 33, 7, color), at(24, 28, scale, sign), l('M15.5 20v15', SHINE, 2.4));
/** a jar of cosmetic cream */
const creamJar = (color: string, lid: string, sign: V, scale = .95): V => g(r(3, 17, 42, 28, 8, color), r(6, 5, 36, 13, 3.5, lid), l('M12 8.5v6M18 8.5v6M24 8.5v6M30 8.5v6M36 8.5v6', SHADE, 1.8), at(24, 32, scale, sign));
/** small bottle with a dropper */
const dropper = (color: string, cap: string, sign: V, scale = .95): V => g(r(19, 1, 10, 12, 5, cap), r(16, 10, 16, 7, 2, '#dba63a'), r(9, 17, 30, 28, 7, color), at(24, 31.5, scale, sign));
/** a roll lying down, with a sheet pulled out */
const roll = (color: string, dark: string, sheet: string): V => g(p('M9 20h31v18l-4-2-4 2-4-2-4 2-4-2-4 2-3-2-4 2z', sheet), r(6, 8, 36, 16, 8, color), e(38, 16, 4.5, 8, dark), e(38, 16, 1.8, 3.5, W), l('M12 12.5h18', SHINE, 2.4));
const bowl = (color: string, inside: V): V => g(e(24, 22, 20, 8, W), e(24, 22, 20, 8, SHADE), inside, p('M4 23h40c0 12-8 20-20 20S4 35 4 23z', color), l('M9 28c1 4 3 7 6 9', SHINE, 2.4));
const washer = (door: string, sign: V): V => g(r(6, 3, 36, 42, 4, '#dfe9f1'), r(6, 3, 36, 9, 4, '#8ea6ba'), c(12, 7.5, 2, W), c(18, 7.5, 2, W), r(28, 5.5, 10, 4, 1, '#4fc3f7'), c(24, 28, 13, '#8ea6ba'), c(24, 28, 10, door), at(24, 28, .7, sign));
const coffeeMachine = (sign: V): V => g(p('M5 6a3 3 0 0 1 3-3h27v11H19v22h17v9H5z', '#4a5563'), r(5, 38, 31, 7, 2, '#2f3742'), r(23, 14, 7, 4, 1, '#2f3742'), c(12, 10, 2.5, RED), p('M21 25h12v7a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z', W), l('M26.5 19v4', '#6d3f1e', 2.4), at(38, 27, 1, sign));
const tablet = (a: string, b: string): V => g(r(-9, -8, 18, 16, 3, a), r(-9, 0, 18, 8, 3, b), c(0, 0, 3.5, RED));
/** small flat packet of spices */
const sachet = (color: string, top: string, sign: V, scale = 1): V => g(r(8, 3, 32, 42, 2.5, color), p('M8 5.5a2.5 2.5 0 0 1 2.5-2.5h27A2.5 2.5 0 0 1 40 5.5V14H8z', top), r(19, 6.5, 10, 4, 2, W), at(24, 29.5, scale, sign));
/** glass jar with holes in the lid */
const shaker = (lid: string, inside: string, label: string, sign: V, scale = .8): V => g(r(13, 3, 22, 10, 3, lid), ...[18, 24, 30].map((x) => c(x, 6.5, 1.3, W)), r(11, 12, 26, 33, 5, inside), r(11, 19, 26, 20, 0, label), at(24, 29, scale, sign));
/** boneless meat */
const steak = (fat: string, meat: string, more: V): V => g(p('M6 26C4 14 14 7 26 7s18 8 17 18-9 16-20 16S8 37 6 26z', fat), p('M10 26c-1-9 6-15 16-15s14 6 13 14-7 12-16 12-12-3-13-11z', meat), more);
const root = (color: string, dark: string): V => g(l('M24 15C22 9 17 6 13 6M24 15V4M24 15c2-6 7-9 11-9', GREEN, 4), p('M14 16c5-4 15-4 20 0 4 7-6 22-10 29-4-7-14-22-10-29z', color), l('M17 22h6M26 27h5M20 33h4', dark, 1.8));
const sausage = (color: string, dark: string): V => g(l('M10 15C12 32 24 40 39 35', dark, 13), l('M10 15C12 32 24 40 39 35', color, 10.5), l('M11 16c2 10 8 16 16 18', SHINE, 2.4));
const wrapPack = (color: string, sign: V): V => g(r(4, 12, 40, 26, 7, color), r(14, 16, 20, 9, 4, W), l('M16 20.5h16', SHADE, 1.8), at(24, 31.5, .5, sign));

export const ART: Record<string, () => V> = {
  /* ---- fruit and vegetables ---- */
  'cherry-tomatoes': () => g(l('M24 5c0 8-10 9-11 17M24 5c0 9 10 10 11 17M24 5v25', DARK, 3), ...[[12, 27], [36, 27], [24, 36]].map(([x, y]) => g(c(x, y, 9, RED), at(x, y - 8, .5, p('M0 4L-9 0-3-1 0-6 3-1 9 0z', GREEN)), e(x - 3, y - 2, 2.2, 3, SHINE, 30)))),
  'pickling-cucumbers': () => g(...[[17, 26, -18], [32, 25, 14]].map(([x, y, a]) => g(e(x, y, 8, 17, '#558b2f', a), ...[[-3, -8], [3, -3], [-3, 2], [2, 8]].map(([dx, dy]) => c(x + dx, y + dy, 1.5, '#c5e1a5'))))),
  'parsley-root': () => root('#f3e3bd', '#c9ab6c'),
  celeriac: () => g(l('M20 16L15 4M24 16V3M28 16l6-11', GREEN, 4), c(24, 29, 16, '#d8bd86'), l('M13 24c3-2 5-2 8 0M28 22c3-1 5 0 7 2M20 36c3 2 6 2 9 0', '#a98a50', 2), l('M16 42l-3 4M24 44v3M32 42l3 4', '#a98a50', 2), ...[[18, 30], [30, 31]].map(([x, y]) => c(x, y, 1.5, '#a98a50'))),
  'spring-onion': () => g(...[-14, -9, -4, 4, 9, 14].map((x) => l(`M${24 + x / 3} 44L${24 + x} 4`, x % 2 ? '#66bb6a' : DARK, 3.6)), r(16, 27, 16, 6, 3, RED)),
  pepper: () => bell(RED),
  courgette: () => g(l('M12 36L35 13', '#2e6b30', 14), l('M9 33L31 11M15 39l23-23', '#7cb342', 1.8), l('M12 36L35 13', '#7cb342', 1.8), l('M37 11l5-5', '#c0a060', 6)),
  'cooked-beetroot': () => g(l('M24 16C22 9 17 5 12 5M24 16V4M24 16c2-7 7-11 12-11', '#c2185b', 3), e(13, 6, 6, 3.5, GREEN, 20), e(35, 6, 6, 3.5, GREEN, -20), e(24, 4, 3.5, 4, GREEN), p('M24 14c10 0 16 6 16 14S31 41 26 42l-2 5-2-5C17 41 8 36 8 28s6-14 16-14z', '#9c1457'), l('M14 25c0 5 3 8 6 10', SHINE, 2.8)),
  cauliflower: () => g(p('M3 21c1 14 9 23 21 23s20-9 21-23c-6 0-9 3-11 7H14c-2-4-5-7-11-7z', '#66bb6a'), ...[[13, 20, 8], [35, 20, 8], [24, 14, 10], [18, 26, 8], [30, 26, 8]].map(([x, y, s]) => g(c(x, y, s, '#d9c793'), c(x, y - 1, s - 1.2, '#fff6d8'))), l('M9 26c2 7 6 12 12 15M39 26c-2 7-6 12-12 15', DARK, 2)),
  cabbage: () => g(c(24, 25, 19, '#7cb342'), p('M24 6c9 0 17 6 19 15-8-4-14 0-19 6-5-6-11-10-19-6C7 12 15 6 24 6z', '#aed581'), l('M24 44V27M24 27c-5-6-11-9-18-7M24 27c5-6 11-9 18-7M24 36c-5-4-9-5-14-4M24 36c5-4 9-5 14-4', '#f1f8e9', 2.2)),
  'napa-cabbage': () => g(p('M24 2c11 3 15 15 13 26-1 9-6 17-13 17s-12-8-13-17C9 17 13 5 24 2z', '#8bc34a'), p('M24 8c6 5 8 14 7 22-1 8-3 14-7 14s-6-6-7-14c-1-8 1-17 7-22z', '#f4f9dd'), l('M24 42V12M24 34l-8-9M24 34l8-9M24 25l-7-9M24 25l7-9', '#a5cf63', 2)),
  rocket: () => g(l('M24 46V9', '#aed581', 3), p('M24 3c5 3 6 7 3 10 6-2 11 1 12 6-5 0-9 1-11 4 5-1 9 2 9 6-6-1-9 1-13 5-4-4-7-6-13-5 0-4 4-7 9-6-2-3-6-4-11-4 1-5 6-8 12-6-3-3-2-7 3-10z', DARK), l('M24 38V9M24 22l7-4M24 22l-7-4M24 31l6-3M24 31l-6-3', '#a5d6a7', 1.8)),
  spinach: () => g(...[-34, 34, 0].map((a) => at(24, 45, 1, g(l('M0 0V-30', '#aed581', 4), p('M0-43C8-40 12-29 10-21 8-15 4-13 0-13S-8-15-10-21C-12-29-8-40 0-43z', a ? DARK : GREEN), l('M0-13V-36M0-19l5-5M0-19l-5-5M0-26l4-5M0-26l-4-5', '#a5d6a7', 1.8)), a)), r(15, 34, 18, 6, 3, '#ef5350')),
  mushrooms: () => g(p('M11 24h14v13c0 5-14 5-14 0z', '#f0dcc0'), p('M2 25C2 13 9 7 18 7s16 6 16 18c-8 3-24 3-32 0z', '#c49a6c'), p('M28 32h11v8c0 5-11 5-11 0z', '#f7e8d2'), p('M21 33c0-9 6-13 13-13s12 5 12 13c-7 3-18 3-25 0z', '#e0bf95'), l('M8 18c2-4 5-6 8-6', SHINE, 2.8)),
  dill: () => g(l('M24 46V20', DARK, 3), ...[[24, 20, 0], [24, 28, -48], [24, 28, 48], [24, 22, -85], [24, 22, 85]].map(([x, y, a]) => at(x, y, 1, l('M0 0V-16M0-4l-5-4M0-4l5-4M0-9l-4-4M0-9l4-4M0-13l-2-4M0-13l2-4', '#4caf50', 2), a))),
  ginger: () => g(l('M10 30L34 27M20 28l-5-14M28 27l6-14M30 28l8 9', '#b98338', 13), l('M10 30L34 27M20 28l-5-14M28 27l6-14M30 28l8 9', '#deb068', 10), l('M12 26l1 7M23 24l1 7M13 17l5-1M31 18l5 2', '#b98338', 1.7), c(39, 38, 4, '#ffe9a8')),
  oranges: () => g(c(19, 21, 16, '#ef7d00'), p('M19 6c4-5 9-5 13-3-2 5-7 7-13 3z', GREEN), e(13, 16, 3, 5, SHINE, 35), c(32, 32, 14, '#ef7d00'), c(32, 32, 12, '#fff3e0'), ...[0, 60, 120, 180, 240, 300].map((a) => at(32, 32, 1, p('M0-1.5L4.3-8.5A10.5 10.5 0 0 0-4.3-8.5z', '#ffa726'), a))),
  lime: () => g(e(17, 21, 15, 13, '#558b2f', -25), e(12, 15, 5, 3, SHINE, -30), c(31, 31, 15, '#558b2f'), c(31, 31, 13, '#f1f8e9'), ...[0, 60, 120, 180, 240, 300].map((a) => at(31, 31, 1.08, p('M0-1.5L4.3-8.5A10.5 10.5 0 0 0-4.3-8.5z', '#9ccc3c'), a))),
  blueberries: () => g(p('M22 12C24 4 32 2 40 5c-3 7-10 10-18 7z', GREEN), ...[[14, 21, '#3f51b5'], [33, 22, '#5468d4'], [23, 34, '#3949ab']].map(([x, y, f]) => g(c(+x, +y, 11, String(f)), at(+x, +y - 3, .42, p('M0-10L3-3 10-3 5 2 7 9 0 5-7 9-5 2-10-3-3-3z', '#1f2a72')), e(+x - 5, +y + 1, 1.8, 3, SHINE, 20)))),
  'red-onion': () => g(p('M20 4c0 7-15 9-15 22 0 10 7 15 16 15s16-5 16-15C37 13 23 11 24 4z', '#a02c74'), l('M21 12C13 18 12 30 17 39M23 12c4 4 7 9 7 14', '#d27bb0', 2), c(33, 33, 12.5, '#8a1f60'), ...[[10.5, W], [8.5, '#e3a3cb'], [6.5, W], [4.3, '#e3a3cb'], [2.2, W]].map(([s, f]) => c(33, 33, +s, String(f)))),
  'green-onion': () => g(...[[12, -5], [24, 0], [36, 5]].map(([x, d]) => g(l(`M${x} 30L${x + d - 3} 4M${x} 24L${x + d + 4} 7`, GREEN, 4.5), l(`M${x} 27v9`, '#c5e1a5', 6.5), e(x, 38, 6, 5.5, '#a9bfae'), e(x, 37.5, 4.8, 4.5, W), l(`M${x - 2} 43l-1 3M${x + 2} 43l1 3`, '#b09a78', 1.8))), r(6, 24, 36, 5, 2.5, '#1e88e5')),
  'bean-sprouts': () => g(...[['M10 28C6 18 16 16 12 7', 12, 7], ['M20 28C26 18 14 14 21 5', 21, 5], ['M29 28C22 20 34 16 29 8', 29, 8], ['M38 28c6-8-4-12 0-20', 38, 8]].map(([d, x, y]) => g(l(String(d), '#c9b98a', 5.5), l(String(d), '#fffbe8', 3.5), e(+x, +y, 4.5, 3.5, '#c0ca33', 25))), p('M4 25h40l-4 16a4 4 0 0 1-4 3H12a4 4 0 0 1-4-3z', '#5c6bc0'), ...[[16, 34, -25], [25, 36, 20], [32, 32, -10]].map(([x, y, a]) => g(e(x, y, 4.5, 3.4, '#9ccc3c', a), l(`M${x - 1.5} ${y}h3`, W, 1.6)))),

  /* ---- bakery ---- */
  rolls: () => g(e(24, 28, 21, 15, '#c77a30'), e(24, 25, 21, 14, '#e8a552'), p('M7 25c8-6 26-6 34 0-8 4-26 4-34 0z', '#fbe0ae'), l('M12 17c4-3 8-4 12-4', SHINE, 2.8)),
  kajzerka: () => g(c(24, 25, 20, '#c77a30'), c(24, 23.5, 19.5, '#eaa94f'), ...[0, 72, 144, 216, 288].map((a) => at(24, 23, 1, l('M0 0C5-4 6-11 2-17', '#a65f1e', 2.8), a)), c(24, 23, 3.2, '#a65f1e')),
  'toast-bread': () => g(p('M15 9c-8 0-9 8-5 11v21a3 3 0 0 0 3 3h27a3 3 0 0 0 3-3V20c4-3 3-11-5-11z', '#b46a28'), p('M10 9C2 9 1 17 5 20v21a3 3 0 0 0 3 3h25a3 3 0 0 0 3-3V20c4-3 3-11-5-11z', '#d68f45'), p('M11 13c-5 0-6 4-2 6v20h23V19c4-2 3-6-2-6z', '#ffe6b8')),
  crispbread: () => g(at(29, 19, 1, g(r(-14, -15, 28, 30, 4, '#a8652a'), r(-14, -16, 28, 29, 4, '#d9a05b')), 14), at(19, 28, 1, g(r(-15, -16, 30, 34, 4, '#a8652a'), r(-15, -17, 30, 33, 4, '#ecbd7a'), ...[-9, 0, 9].flatMap((x) => [-11, -4, 3, 10].map((y) => e(x, y, 2.4, 1.7, '#b0702f')))), -8)),
  tortilla: () => g(...[[29, 19], [19, 28]].map(([x, y]) => g(c(x, y, 17.5, '#c08a45'), c(x, y, 16, '#fbe3b4'))), ...[[13, 22, 3], [24, 21, 2.2], [27, 31, 3.2], [17, 34, 2.6], [9, 30, 2], [20, 28, 1.6], [38, 14, 2.6], [30, 8, 2]].map(([x, y, s]) => e(x, y, s, s * .75, '#b9722c', 20))),
  'pizza-bases': () => g(c(24, 24, 21, '#d08e43'), c(24, 23.5, 19.5, '#eebd77'), c(24, 24, 15.5, '#fbe6bd'), ...[[18, 19], [29, 17], [32, 27], [22, 31], [14, 27], [25, 24]].map(([x, y]) => c(x, y, 1.5, '#d9a860'))),
  donut: () => g(e(24, 29, 20, 15, '#a85a1f'), p('M4 28c0-13 9-19 20-19s20 6 20 19c-10 5-30 5-40 0z', '#c9752d'), p('M4 28c10 5 30 5 40 0l0 4c-10 5-30 5-40 0z', '#ffe2ad'), p('M9 18c3-7 9-9 15-9s12 2 15 9c-1 4-4 1-6 4s-4-1-7 1-5-2-8 0-7-1-9-5z', '#fff4f7'), ...[[18, 14], [26, 13], [31, 17], [23, 18]].map(([x, y]) => r(x, y, 4, 2, 1, ORANGE))),

  /* ---- dairy ---- */
  milk: () => carton(BLUE, NAVY, cow(), .92, '#bfe3ff'),
  'cheese-block': () => g(p('M5 20l12-9h26v18l-10 9H5z', '#c62828'), p('M5 20h28v18H5z', '#ffc93c'), p('M5 20l12-9h26l-10 9z', '#ffdd75'), ...[[12, 26, 2.5], [23, 31, 3], [27, 24, 1.6]].map(([x, y, s]) => c(x, y, s, '#e59d12'))),
  'cottage-cheese': () => g(e(24, 36, 22, 9, '#1565c0'), e(24, 34, 22, 9, '#42a5f5'), p('M7 26l17-15 18 10v11l-17 7-18-5z', EDGE), p('M7 26l17-15 18 10-17 9z', W), p('M7 26l18 4v9L7 34z', '#eef3f7'), p('M25 30l17-9v11l-17 7z', '#cfdce6'), l('M16 23l8-7M22 25l9-6M30 24l6-3', EDGE, 1.8)),
  'country-cheese': () => tub('#43a047', '#e8f5e9', g(...[[-9, 0], [-3, -3], [4, -1], [10, 1], [-5, 4], [1, 4], [7, 5]].map(([x, y]) => c(x, y, 3.9, W)))),
  grani: () => tub('#1565c0', '#ffd54f', g(...[[-9, 0], [-3, -3], [4, -1], [10, 1], [-5, 4], [1, 4], [7, 5]].map(([x, y]) => c(x, y, 3.9, W)))),
  almette: () => g(p('M6 20h36l-3 18a5 5 0 0 1-5 4H14a5 5 0 0 1-5-4z', '#5d9c3b'), p('M6 20c2-5 7-4 8-8 1 3 5 2 7-3 1-3 5-4 7 0 2 5 6 4 7 8 1 0 6 0 7 3z', '#dfe9d3'), l('M14 16c3 2 6 1 9-2M27 13c1 3 4 4 7 4', EDGE, 1.8), ...[[19, 17], [27, 17], [33, 18]].map(([x, y]) => l(`M${x} ${y}l2-2`, GREEN, 2.2)), at(24, 31, .8, leaf(W))),
  'cream-cheese': () => g(p('M5 21h38l-3 17a4 4 0 0 1-4 3H12a4 4 0 0 1-4-3z', '#5b8def'), r(2.5, 14, 43, 8, 3.5, '#dbe8ff'), p('M13 31c3-6 7 1 11-3s7 3 11-1c0 7-4 9-11 9s-11-1-11-5z', W)),
  mozzarella: () => g(c(32, 30, 14, '#c62828'), c(32, 30, 12, '#ff6b5e'), ...[20, 100, 180, 260, 340].map((a) => at(32, 30, 1, e(0, -7, 2.6, 3.8, '#ffc1a6'), a)), c(17, 22, 15.5, '#9fb6c8'), c(17, 21.5, 14.5, W), l('M8 19c1-4 4-6 7-7', '#cfdce6', 2.8), at(28, 10, .95, leaf(GREEN))),
  feta: () => g(...[[6, 20], [24, 18], [15, 5]].map(([x, y]) => g(p(`M${x} ${y + 5}l5-5h14v12l-5 5H${x}z`, '#aec4d6'), r(x, y + 5, 14, 12, 1, W), p(`M${x} ${y + 5}l5-5h14l-5 5z`, '#e6eef5'))), p('M2 30h44c0 9-7 15-15 15H17C9 45 2 39 2 30z', '#1976d2'), l('M7 34c1 3 3 5 5 6', SHINE, 2.4), at(38, 14, .85, olive()), at(9, 14, .75, olive())),
  'goat-cheese': () => g(c(24, 24, 21, '#00796b'), c(24, 24, 18, '#26a69a'), at(24, 23, 1.2, goat())),
  parmesan: () => g(p('M3 32L31 7c7 2 12 8 13 15v13L3 42z', '#e2a63c'), p('M3 32L31 7c7 2 12 8 13 15z', '#ffe08a'), p('M31 7c7 2 12 8 13 15v13l-4 .7V23C39 16 35 11 28 9.5z', '#9c5a1c'), l('M10 36l4-1M20 31l5-1M30 32l4-1M18 37l3-.5', '#fff0bd', 2)),
  mascarpone: () => tub('#7b1fa2', '#e1bee7', p('M-13 7C-15 0-8-1-7-4-6-10 1-12 5-9 2-8 3-5 6-4 12-3 15 2 12 7z', W), .9),
  ricotta: () => g(e(24, 38, 22, 8, '#bf360c'), e(24, 36, 22, 8, '#ff8a50'), p('M13 13c0-8 22-8 22 0l5 22c-3 7-29 7-32 0z', '#b4c6d6'), p('M14.5 13c0-6 19-6 19 0l4.8 21c-3 5.5-25.6 5.5-28.6 0z', W), l('M13.5 19c4 3.5 17 3.5 21 0M12 26c5 4 19 4 24 0M10.5 33c6 4 21 4 27 0', '#c3d3df', 2.6), l('M17 11c3-2 6-2 9-2', '#dfe8ef', 2.4)),
  halloumi: () => g(...[[28, 15, 8], [20, 32, -8]].map(([x, y, a]) => at(x, y, 1, g(r(-17, -9, 34, 21, 5, '#d9a441'), r(-17, -11, 34, 20, 5, '#fff0b8'), l('M-10-8l-2 14M-2-8l-2 14M6-8L4 6M13-7l-2 13', '#a55b1c', 3.2)), a))),
  yogurt: () => cup('#b9dcfa', BLUE, g(p('M-15-6H15L13.4 9H-13.4z', BLUE), text(0, 5.8, 11.5, W, 'JOG'))),
  'fruit-yogurt': () => cup('#ff9ebb', '#d81b60', berry(), 1.05),
  skyr: () => cup('#283e63', '#90caf9', g(p('M-13 9L-4-7 1 1 5-5 13 9z', W), p('M-4-7l-4 7 3-1 2 2 2-3z', '#90caf9'))),
  kefir: () => bottle('#a5dba8', DARK, DARK, text(0, 6, 17, W, 'K'), .9),
  buttermilk: () => carton('#b388eb', '#6a1b9a', g(p('M-9-11H9L6.5 10a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2z', '#9575cd'), p('M-7-5C-3-8 3-2 7-5L5 10H-5z', W)), .8, '#ede1fb'),
  'cream-18': () => cup('#ffc9c9', RED, g(p('M-15-7H15L13 11H-13z', RED), text(0, 7, 14, W, '18')), 1),
  'cream-30': () => carton('#ffb74d', '#e65100', text(0, 7, 19, '#e65100', '30'), 1),
  tofu: () => g(p('M5 18l10-8h28v19l-10 9H5z', '#d9c9a0'), r(5, 18, 28, 20, 2, '#fff5dc'), p('M5 18l10-8h28l-10 8z', '#fffbf0'), h('path', { d: 'M5 18l10-8h28v19l-10 9H5zM5 18h28v20M33 18l10-8', fill: 'none', stroke: '#cdb988', 'stroke-width': 1.5 }), at(19, 28, .85, leaf())),
  margarine: () => tub(YELLOW, RED, sun(W, '#fb8c00'), .85),

  /* ---- meat and fish ---- */
  'chicken-breast': () => g(p('M6 33C2 20 15 6 29 6c9 0 15 6 14 14-1 9-9 10-16 15-8 6-18 6-21-2z', '#e8908a'), p('M9 32c-3-10 8-22 20-23 7 0 12 4 11 11-1 7-8 8-15 13-7 5-14 5-16-1z', '#ffc2b8'), l('M14 30c3-8 9-13 17-16M20 31c4-5 8-8 14-10', '#f09c94', 2.2), l('M13 22c3-5 7-8 12-9', W, 2.4)),
  'minced-meat': () => g(p('M3 24h42l-4 15a4 4 0 0 1-4 3H11a4 4 0 0 1-4-3z', BLACK), l('M9 23c0-9 8-9 8-1M15 16c1-9 10-9 10 0M23 15c2-8 11-7 11 1M31 21c0-8 9-7 8 2M17 23c0-8 9-8 9 0M25 23c0-8 8-8 8 0', '#c62845', 6), l('M10 21c1-4 4-4 5-1M17 14c1-4 5-4 6-1M26 13c2-3 5-2 6 1M33 19c1-3 4-2 4 2M19 21c1-3 4-3 5 0M27 21c1-3 3-3 4 0', '#ff8a9c', 1.8)),
  'minced-beef': () => g(p('M3 24h42l-4 15a4 4 0 0 1-4 3H11a4 4 0 0 1-4-3z', '#1e88e5'), l('M9 23c0-9 8-9 8-1M15 16c1-9 10-9 10 0M23 15c2-8 11-7 11 1M31 21c0-8 9-7 8 2M17 23c0-8 9-8 9 0M25 23c0-8 8-8 8 0', '#7d1522', 6), l('M10 21c1-4 4-4 5-1M17 14c1-4 5-4 6-1M26 13c2-3 5-2 6 1M33 19c1-3 4-2 4 2M19 21c1-3 4-3 5 0M27 21c1-3 3-3 4 0', '#c94a55', 1.8), at(24, 34, .72, cow())),
  'pork-shoulder': () => steak('#ffd2c2', '#d9486a', g(l('M15 30c5-3 9 2 14-1M17 17c4-2 7-1 9 1', '#ffb3bf', 2.6), e(31, 23, 6.5, 5.5, '#fff6e6'), e(31, 23, 3.2, 2.6, '#e8a08a'), l('M14 35c6 3 14 2 19-2', '#ffd2c2', 2.6))),
  'pork-loin': () => steak('#ffd9c7', '#ee6b7a', g(p('M6 26C4 14 14 7 26 7l0 3C16 10 9 16 9.5 26z', '#ffd9c7'), l('M18 22c5-4 10-4 14-1M18 29c4-2 8-2 12 0', '#ffb8bd', 2.6))),
  'pork-neck': () => steak('#e88a8a', '#c9374b', g(l('M14 20c5 4 6-5 12-1s7-2 11 1M13 28c4-3 7 3 11 0s7 3 13-2M19 34c3-3 6 0 9-1', '#ffe1da', 2.8))),
  sopocka: () => g(...[[31, 19], [17, 29]].map(([x, y]) => g(c(x, y, 15, '#c9772b'), c(x, y, 12.5, '#f59aa2'), l(`M${x - 6} ${y - 2}c4-3 7-3 11 0M${x - 5} ${y + 5}c3-2 6-2 9 0`, '#ffd0d3', 2.4)))),
  ham: () => g(l('M37 11l5-5', '#ecd2a4', 6), c(43, 9, 3, '#ecd2a4'), c(39, 4.5, 3, '#ecd2a4'), p('M34 9c9 6 9 20 1 28-9 9-24 9-30 2C0 32 4 18 14 11c7-5 14-6 20-2z', '#c0562f'), e(17, 29, 13, 14, '#ffe3dc', 40), e(17, 29, 10.5, 11.5, '#f47c8c', 40), c(17, 29, 3.6, '#fff3e0'), l('M27 12c5 2 8 7 7 13', SHINE, 2.8)),
  sausage: () => g(l('M10 9C5 50 43 50 38 9', '#7a2a16', 14), l('M10 9C5 50 43 50 38 9', '#c04a2c', 11), l('M9 13c-1 12 3 20 9 23', SHINE, 2.6), l('M10 3V0M38 3V0', '#7a2a16', 3), l('M15 36l4-5M24 41v-6M33 36l-4-5', '#8f3319', 2)),
  frankfurters: () => g(...[[0, 0], [9, -10]].map(([x, y]) => at(x - 2, y + 7, 1, sausage('#f4845f', '#c9532f')))),
  kabanosy: () => g(...[-15, -7.5, 0, 7.5, 15].map((x) => g(l(`M${24 + x * .6} 44L${24 + x} 5`, '#5f1d10', 6.5), l(`M${24 + x * .6 - 1} 43L${24 + x - 1} 6`, '#a13a22', 3))), r(12, 24, 24, 7, 3, YELLOW)),
  salmon: () => g(p('M24 6c12 0 20 8 20 18 0 8-3 15-7 17-4 1-4-7-7-11-2-3-10-3-12 0-3 4-3 12-7 11-4-2-7-9-7-17C4 14 12 6 24 6z', '#7b8a99'), p('M24 9c10 0 17 6 17 15 0 6-2 12-4 14-2-2-2-7-5-11-3-4-13-4-16 0-3 4-3 9-5 11-2-2-4-8-4-14C7 15 14 9 24 9z', '#ff7a4d'), l('M13 17c2 4 1 9-1 13M20 11c1 4 0 7-1 10M28 11c-1 4 0 7 1 10M35 17c-2 4-1 9 1 13', '#ffd2bf', 2.2)),
  'hot-smoked-salmon': () => g(l('M16 13c-4-4 4-6 0-10M27 12c-4-4 4-6 0-9', '#90a4b4', 3), p('M34 28L46 15c-2 8-2 16 0 25z', '#8a4a1c'), p('M13 16c11-1 21 4 27 12-6 9-16 15-27 15z', '#b8651f'), p('M14 17c10 0 19 4 25 11-8-3-16-4-25-4z', '#8a4a1c'), l('M27 29c2 3 2 5 0 8M33 28c1 2 1 4 0 6', '#f0a94e', 2.2), e(13, 29.5, 10.5, 14, '#8a4a1c'), e(13, 29.5, 8.5, 12, '#ff8a5c'), l('M13 20v19M8 24c3 1 4 3 5 5 1-2 2-4 5-5M8 32c3 1 4 3 5 5 1-2 2-4 5-5', '#ffe0cf', 2)),
  'smoked-salmon': () => g(p('M2 33C5 15 22 4 46 7c0 17-12 33-34 34-6 0-10-3-10-8z', '#e2502a'), p('M4 32C8 16 24 7 44 9c-1 15-12 28-32 29-5 0-8-2-8-6z', '#ff7d4d'), l('M12 23c5 2 8 7 8 14M19 16c6 3 10 9 10 17M28 11c5 3 9 8 9 14', '#ffd3c0', 2.2), c(37, 37, 9.5, '#fbc02d'), c(37, 37, 7.8, '#fff9c4'), l('M37 31v12M32 34l10 6M32 40l10-6', '#fbc02d', 1.8)),

  /* ---- frozen ---- */
  'frozen-vegetables': () => bag('#2e9e5b', g(c(-6, 5, 4.5, '#b6e04a'), c(3, 8, 4.5, '#b6e04a'), c(-2, -1, 4.5, '#b6e04a'), r(3, -5, 8, 8, 1.5, ORANGE), at(-7, -8, .6, snow(W)), at(7, -10, .45, snow(W))), 1),
  'frozen-fruit': () => bag('#7e3fb5', g(at(-5, 3, .75, berry()), c(7, 5, 5, '#3949ab'), c(6, -4, 4.5, '#ff5277'), at(-6, -10, .5, snow(W)), at(7, -11, .4, snow(W))), 1),
  'fish-fingers': () => g(...[[4, 27, -8], [9, 16, 4], [5, 5, -5]].map(([x, y, a]) => at(x, y, 1, g(r(0, 3, 37, 12, 4, '#b5651d'), r(0, 1, 37, 12, 4, '#f0a03c'), ...[[6, 5], [13, 9], [20, 4], [27, 8], [32, 5]].map(([dx, dy]) => c(dx, dy, 1.4, '#ffd88a'))), a))),

  /* ---- dry goods ---- */
  semolina: () => paper('#00a79d', g(p('M-11 0C-10-9 10-9 11 0z', W), at(0, -8, .55, berry()), p('M-13-1H13C13 7 8 12 0 12S-13 7-13-1z', '#ffb300'), l('M-8 3c1 3 2 4 4 5', SHINE, 2)), 1.05, '#00695c'),
  buckwheat: () => paper('#a5703d', g(r(-12, -9, 24, 19, 4, '#fff3dc'), ...[[-6, -4], [0, -5], [6, -4], [-3, 1], [4, 1], [-6, 5], [1, 6], [7, 5]].map(([x, y]) => p(`M${x} ${y - 3}l3 5h-6z`, '#6d3f1e')))),
  flour: () => paper('#f5ead2', g(c(0, 0, 12, '#c62828'), at(0, 0, .8, wheat('#ffe082'))), 1.05, '#c62828'),
  sugar: () => paper('#64b5f6', g(...[[-11, 0], [1, 0], [-5, -11]].map(([x, y]) => g(r(x, y, 11, 11, 1.5, W), h('rect', { x, y, width: 11, height: 11, rx: 1.5, fill: 'none', stroke: '#9fc3e2', 'stroke-width': 1.3 })))), 1.05, NAVY),
  'icing-sugar': () => paper('#9575cd', g(p('M-12 9C-8 3-5-3 0-3S8 3 12 9z', W), ...[[-7, -6], [0, -9], [7, -6], [-3, -5.5], [4, -4]].map(([x, y]) => c(x, y, 1.6, W))), 1.05, '#4527a0'),
  'corn-flour': () => paper('#ffd23f', at(0, 0, 1.15, corn()), 1, GREEN),
  'potato-starch': () => paper('#7cb342', g(e(0, 0, 12.5, 9.5, '#d9a75a', -20), ...[[-6, 1], [0, -4], [5, -1], [1, 4]].map(([x, y]) => c(x, y, 1.4, '#9a6a2c')), l('M-8-2C-6-5-4-6-1-7', SHINE, 2)), 1, '#33691e'),
  jelly: () => g(e(24, 40, 22, 5.5, '#64b5f6'), p('M7 39c1-9 3-16 6-20 2-9 20-9 22 0 3 4 5 11 6 20-6 4-28 4-34 0z', '#e53950'), e(24, 16.5, 10, 4.5, '#ff7d8c'), l('M16 23c-1 5-2 10-2 15M24 24v16M32 23c1 5 2 10 2 15', '#b51f38', 2.4), l('M12.5 25c-1 3-2 6-2 9', SHINE, 2.6)),
  'matcha-granola': () => bag('#a4c639', g(c(0, 1, 13, '#fff8e1'), ...[[-6, -3, '#c98a3c'], [2, -6, '#a8652a'], [7, 1, '#c98a3c'], [-5, 6, '#a8652a'], [3, 7, '#c98a3c']].map(([x, y, f]) => c(+x, +y, 4.2, String(f))), at(0, 1, .6, leaf(DARK))), 1.05, '#558b2f'),
  oats: () => box('#f6c343', g(at(0, -7, .85, wheat('#8a4b12')), p('M-10 5H10C10 12 6 15 0 15S-10 12-10 5z', '#c0392b'), e(0, 5, 10, 3, '#fff3dc'))),
  oil: () => bottle('#ffd43b', '#f08c00', '#fff8dc', sun('#ffb300'), .65),
  'rapeseed-oil': () => bottle('#f2b600', GREEN, GREEN, g(...[45, 135, 225, 315].map((a) => at(0, 0, 1, e(0, -6, 5, 6, '#ffeb3b'), a)), c(0, 0, 3, '#7cb342')), .68),
  'olive-oil': () => bottle('#4f6b1f', '#2f3d14', '#f3efd2', olive(), .72),
  sweetcorn: () => can('#2e9e5b', corn(), 1),
  beans: () => can('#fff3dc', bean('#a3262a'), 1.15),
  chickpeas: () => can('#7e57c2', g(...[[-6, -2], [1, -5], [7, 0], [-2, 4], [5, 6]].map(([x, y]) => g(c(x, y, 4.5, '#f0c97d'), c(x - 1, y - 1.5, 1.2, W)))), 1.05),
  lentils: () => bag('#ef6c00', g(c(0, 0, 13, '#fff3dc'), ...[[-6, -5, -20], [3, -7, 15], [8, 0, 40], [-1, 0, 0], [-8, 3, 30], [4, 7, -25], [-3, 8, 10]].map(([x, y, a]) => g(e(x, y, 4, 3, '#7a8b2a', a), e(x - .8, y - .8, 1.7, 1, SHINE, a)))), 1, '#b34700'),
  tuna: () => flatCan('#1976d2', fish(W)),
  'black-pepper': () => g(c(24, 6, 4, '#c98a4b'), p('M16 17c0-6 3-8 8-8s8 2 8 8z', '#8d5a34'), r(17, 17, 14, 3, 1, '#c3ced8'), p('M17 20h14c-3 8 0 12 3 18v4a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3v-4c3-6 6-10 3-18z', '#6d3f1e'), l('M20 24c0 5-2 8-3 12', SHINE, 2.2), ...[[7, 41], [5, 34], [41, 36], [42, 43]].map(([x, y]) => c(x, y, 2.8, BLACK))),
  'stock-cubes': () => g(...[[3, 22], [23, 25], [13, 4]].map(([x, y]) => g(p(`M${x} ${y + 5}l5-5h16v14l-5 5H${x}z`, '#b57b00'), r(x, y + 5, 16, 14, 1, '#ffc62e'), p(`M${x} ${y + 5}l5-5h16l-5 5z`, '#ffe08a'), at(x + 8, y + 12, .5, heart())))),
  'white-pepper': () => g(c(24, 6, 4, '#2f6690'), p('M16 17c0-6 3-8 8-8s8 2 8 8z', '#3f7fae'), r(17, 17, 14, 3, 1, '#c3ced8'), p('M17 20h14c-3 8 0 12 3 18v4a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3v-4c3-6 6-10 3-18z', '#5b9bc9'), l('M20 24c0 5-2 8-3 12', SHINE, 2.2), ...[[7, 41], [5, 33], [42, 35], [42, 43]].map(([x, y]) => g(c(x, y, 4, '#b08d4c'), c(x, y, 2.8, '#fbeecb')))),
  'sweet-paprika': () => sachet('#ff7a3c', '#c62828', g(c(0, 0, 13, W), at(-11.5, -11.5, .48, bell(RED)))),
  'hot-paprika': () => sachet('#a31515', BLACK, g(p('M0 13C-13 11-12-1-4-7-4-1 0-1 0-14 11-7 14 11 0 13z', '#ffb300'), at(0, 3, .85, chilli())), 1),
  cumin: () => sachet('#e9c27a', '#6d8b2e', g(...[[-7, -5, 40], [2, -8, 15], [8, -1, 60], [-2, 1, -35], [-8, 7, 20], [4, 8, -20]].map(([x, y, a]) => g(e(x, y, 2.6, 6, '#7a5223', a), at(x, y, 1, l('M0-4V4', '#c79a55', 1.3), a)))), 1.05),
  nutmeg: () => g(e(17, 19, 13, 15.5, '#9a6533', -20), l('M10 12c3 4 0 8 3 13M18 8c2 5-1 9 2 15', '#6d421c', 2), l('M8 16c0-3 2-6 4-7', SHINE, 2.6), e(31, 31, 14, 13.5, '#7a4a1e'), e(31, 31, 11.5, 11, '#efd9ae'), l('M23 28c4-3 4 4 8 0s4 3 8 0M23 35c4-3 5 3 8 0s4 2 7-1M27 23c2 2 5-1 8 1', '#8a5526', 2)),
  'garlic-granules': () => shaker(PURPLE, '#f0dcae', '#7e57c2', garlic()),
  'bouillon-powder': () => jar('#f2b91f', GREEN, g(l('M-4-9c-2-2 2-3 0-5M4-9c-2-2 2-3 0-5', '#90a4ae', 2), r(-13, -3, 26, 4, 2, '#c62828'), p('M-10 0H10V7a4 4 0 0 1-4 4H-6a4 4 0 0 1-4-4z', RED), r(-11, -6, 22, 3.5, 1.5, '#ff8a80')), .8),

  /* ---- sauces and jars ---- */
  ketchup: () => squeeze('#e02b20', '#2e7d32', g(c(0, 0, 11, W), at(0, 0, .85, tomato())), .95),
  mayonnaise: () => jar('#ffe88a', NAVY, g(e(0, 0, 9.5, 11.5, '#f0a45d'), e(-3, -3, 2, 3.5, SHINE)), .75, '#6bb8f7'),
  'vegan-mayo': () => jar('#ffe88a', DARK, leaf(W), .8, GREEN),
  mustard: () => squeeze('#ffc107', '#8d5a34', g(c(0, 0, 11, '#fff3c4'), ...[[-4, -3], [3, -4], [0, 2], [-5, 4], [5, 4]].map(([x, y]) => c(x, y, 2.2, '#a86a00'))), .95),
  horseradish: () => jar('#f6eeda', '#6d4c41', g(l('M0-5C-2-10-6-11-10-10M0-5V-12M0-5C2-10 6-11 10-10', '#a5e06a', 3.4), p('M-5-5C-2-8 3-8 5-5 6 1 3 4 2 8 1 11 0 13-1 14-3 11-3 8-4 5-6 1-6-2-5-5z', '#fff3d6')), .98, '#c62828'),
  'tomato-paste': () => tube('#d32f2f', GREEN, g(c(0, 0, 11, W), at(0, 0, .85, tomato())), .85),
  passata: () => bottle('#d93025', '#2e7d32', '#fff3dc', tomato(), .75),
  pesto: () => jar('#558b2f', '#33691e', g(at(-4, 1, .8, leaf('#2e9e3b')), at(6, 1, .65, leaf('#66bb6a'))), .9),
  hummus: () => bowl('#e07b39', g(e(24, 21, 17, 6.5, '#edcf95'), l('M14 21c3-5 18-5 18 0 0 3-11 3-11 0', '#c99b52', 2.2), c(31, 18, 2.2, '#c9362b'), c(17, 24, 1.5, GREEN), c(24, 21, 2.5, '#f6e2ae'))),
  guacamole: () => g(bowl('#8d5a34', g(e(24, 21, 17, 6.5, '#8bc34a'), l('M13 21c3-4 9-4 12-1', '#c5e1a5', 2.4), c(22, 23.5, 1.8, RED), c(14, 23, 1.5, RED))), p('M27 22L31 3 45 16z', '#ffc33d'), l('M33 9l1 1M37 13l1 1M32 15l1 1', '#d98e00', 2)),
  'peanut-butter': () => jar('#c98a43', '#c62828', nut(), .72, '#ffe9bd'),
  jam: () => jar('#c2185b', '#ff8a80', berry(), .75),
  vinegar: () => bottle('#8fd4f2', '#6d4c41', '#558b2f', text(0, 5.5, 16, W, 'OCET'), .5),

  'lemon-juice': () => g(bottle('#ffe135', GREEN, '#ffe135', g()), at(29, 31, 1.15, slice('#f5b800', '#ffd21f'))),
  'lime-juice': () => g(bottle('#8bc34a', DARK, '#8bc34a', g()), at(29, 31, 1.15, slice('#558b2f', '#9ccc3c'))),

  /* ---- sweets and drinks ---- */
  crisps: () => bag('#e53935', g(e(-3, 1, 11, 7.5, '#ffcf4a', -20), e(4, 5, 9, 6, '#ffb81f', 25), l('M-9 1c4-3 8-4 12-3M0 6c3 1 6 1 8 0', '#d98e00', 1.6)), 1.05),
  'sponge-biscuits': () => g(...[[24, 36], [15, 24], [33, 23], [24, 12]].map(([x, y]) => g(e(x, y + 3, 13, 8, '#c07f33'), e(x, y, 13, 8, '#f3c272'), e(x, y - .5, 9.5, 5.2, '#ffe1a3'), l(`M${x - 5} ${y - 2}h.1M${x + 3} ${y + 1}h.1M${x + 5} ${y - 2}h.1M${x - 2} ${y + 1.5}h.1`, '#d99c4a', 1.8)))),
  gummies: () => at(24, 23, 1.45, g(c(-5.5, -13, 3.2, RED), c(5.5, -13, 3.2, RED), c(0, -8.5, 7.2, RED), e(0, 4, 8, 9, RED), e(-8.5, 0, 3, 4.2, RED, 30), e(8.5, 0, 3, 4.2, RED, -30), e(-5, 12, 4.2, 4.2, RED), e(5, 12, 4.2, 4.2, RED), c(-2.6, -9.5, 1.2, BLACK), c(2.6, -9.5, 1.2, BLACK), e(0, -6.5, 1.8, 1.2, BLACK), e(0, 4.5, 4.5, 5.5, SHINE))),
  raisins: () => box('#d32f2f', g(c(0, 0, 12.5, '#ffe9bd'), ...[[-5, -4, -20], [5, -3, 50], [-3, 6, 10], [6, 6, -40]].map(([x, y, a]) => at(x, y, 1, g(p('M-5-1C-5-4-2-5 0-4 3-5 6-3 5 0 6 3 3 5 0 4-3 5-6 3-5-1z', '#5b2a56'), l('M-2.5-1.5l1.5 2M1-2l.5 3M3 1l-1 1', '#b383ab', 1.3)), a))), 1),
  water: () => bottle('#7fd0fb', '#1565c0', '#1e88e5', drop(W), .65),
  'sparkling-water': () => g(bottle('#8fe3c4', '#00796b', '#00a27f', g(c(-6, 4, 4, W), c(3, -3, 5, W), c(8, 6, 3, W)), .7), c(18, 42, 1.5, W), c(28, 41, 1.5, W), c(29, 20, 1.5, W)),
  cola: () => bottle('#4a1d10', RED, RED, l('M-13 2C-7-7 0 7 6-1S12-3 13-4', W, 4.5), .8),
  'cola-zero': () => bottle('#33150c', BLACK, BLACK, text(0, 6.5, 18, '#ff5252', '0'), .95),
  'coffee-beans': () => bag('#5a2d14', g(c(0, 0, 13, '#ffe0b2'), at(-4.5, -1, .85, coffeeBean('#8d5a34', '#3b1f14'), 20), at(5, 2, .85, coffeeBean('#8d5a34', '#3b1f14'), -25)), 1, '#c62828'),
  'zywiec-zero': () => tin('#f0a51e', g(r(-13, -9, 26, 18, 0, W), text(0, 6, 16, '#1565c0', '0%'))),
  tea: () => g(r(5, 16, 30, 24, 8, '#26a69a'), l('M35 21h3a5 5 0 0 1 0 11h-3', '#26a69a', 4), e(20, 16, 15, 4.5, W), e(20, 16, 12.5, 3.2, '#c8702a'), l('M24 16c0 5 1 6 1 9', W, 1.8), r(20, 24, 11, 11, 1.5, '#ffd54f'), at(25.5, 29.5, .42, leaf(DARK)), r(3, 41, 34, 4, 2, '#80cbc4'), l('M14 9c-2-2 2-4 0-6M22 9c-2-2 2-4 0-6', '#9fb4c4', 2.2)),
  'oat-milk': () => carton('#d9a45b', '#8a5a24', wheat('#c57f1d'), .85, '#fff6e2'),

  /* ---- household ---- */
  'paper-towels': () => g(r(8, 41, 32, 5, 2.5, '#8d5a34'), r(22, 1, 4, 8, 2, '#8d5a34'), r(12, 7, 24, 35, 3, W), h('path', { d: 'M12 10a3 3 0 0 1 3-3h18a3 3 0 0 1 3 3v32H12z', fill: 'none', stroke: EDGE, 'stroke-width': 1.5 }), e(24, 8, 12, 3, '#d5e0e8'), l('M12 19h24M12 31h24', '#64b5f6', 2.4), ...[[18, 25], [30, 25], [18, 37], [30, 37]].map(([x, y]) => at(x, y, .32, flower('#64b5f6', W)))),
  'dish-soap': () => g(squeeze('#43c463', '#ffd54f', plate(), .9), c(39, 9, 4, '#8fd3f7'), c(8, 7, 3, '#8fd3f7'), c(38, 8, 1.2, W)),
  'dishwasher-tablets': () => g(at(17, 16, 1.4, tablet('#80d8ff', '#00a27f'), -12), at(30, 31, 1.6, tablet('#a9d8ff', '#1565c0'), 10)),
  'washing-liquid': () => jug('#2f80ed', '#ff9800', shirt(W)),
  'washing-liquid-black': () => jug('#2b2d33', '#8e24aa', shirt('#b9bfca')),
  'washing-liquid-colour': () => jug('#e91e78', '#ffca28', g(h('clipPath', { id: 'shopka-shirt' }, shirt(W)), h('g', { 'clip-path': 'url(#shopka-shirt)' }, r(-12, -10, 9, 22, 0, '#ffd54f'), r(-4, -10, 8, 22, 0, '#4dd0e1'), r(3.5, -10, 9, 22, 0, '#aeea00')))),
  'fabric-softener': () => jug('#c9a6f0', '#7e57c2', flower(W), 1.05),
  'washing-machine-cleaner': () => washer('#4fc3f7', g(sparkle(W), at(9, -8, .5, sparkle(W)))),
  'dishwasher-liquid': () => g(pump('#0277bd', '#ff7043', g(plate(), l('M-3-4v8M3-4v8', NAVY, 1.8)), 1)),
  'rinse-aid': () => squeeze('#7e3fb8', '#4dd0e1', g(p('M-7-12H7C8-3 5 1 0 1S-8-3-7-12z', W), l('M0 0V9M-5 10H5', W, 2.8), at(9, -9, .6, sparkle())), 1),
  'dishwasher-cleaner': () => g(r(6, 3, 36, 42, 4, '#dfe9f1'), r(6, 3, 36, 9, 4, '#5f7d95'), r(11, 6, 12, 3, 1.5, W), c(36, 7.5, 2, '#69f0ae'), r(10, 15, 28, 26, 2, '#46627a'), ...[15, 24, 33].map((x) => g(e(x, 29, 3.4, 8, W), e(x, 29, 1.6, 5, '#c5d7e5'))), l('M12 38h24', '#c5d7e5', 2.4), at(36, 17, .85, sparkle())),
  'coffee-machine-tablets': () => coffeeMachine(at(0, 0, 1, g(c(0, 0, 8, W), c(0, 0, 6.5, '#ff7043'), l('M-3 0h6', W, 2.2)))),
  'descaling-tablets': () => coffeeMachine(at(0, 0, 1.05, g(drop(W), at(0, 0, .82, drop('#29b6f6'))))),
  'floor-cleaner': () => g(l('M37 3L23 28', '#b5793d', 4), p('M9 26h30l-3 16a4 4 0 0 1-4 3H16a4 4 0 0 1-4-3z', '#ef5350'), e(24, 26, 15, 4.5, '#b3e5fc'), l('M9 26c2-12 28-12 30 0', '#90a4ae', 2.4), ...[[17, 24, 4], [24, 23, 5], [31, 25, 3.5]].map(([x, y, s]) => c(x, y, s, W)), at(24, 36, .6, drop(W))),
  'glass-cleaner': () => spray('#4fc3f7', '#1565c0', g(r(-10, -10, 20, 20, 1.5, W), r(-8, -8, 7, 7, .5, '#81d4fa'), r(1, -8, 7, 7, .5, '#81d4fa'), r(-8, 1, 7, 7, .5, '#81d4fa'), r(1, 1, 7, 7, .5, '#81d4fa'))),
  'surface-cleaner': () => aerosol('#f39c12', '#6d3f1e', g(r(-11, -5, 22, 5, 1.5, '#6d3f1e'), l('M-8 0v10M8 0v10', '#6d3f1e', 3), at(6, -11, .5, sparkle(W))), .95),
  domestos: () => g(p('M22 13C16 13 13 11 8 5l4-4c6 7 9 5 15 6z', RED), p('M20 9h9c1 6 8 7 8 16v16a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V25c0-9 7-10 8-16z', '#1546a0'), at(24.5, 31, .95, toilet())),
  'drain-cleaner': () => pump('#37474f', RED, g(l('M-7-11V2a6 6 0 0 0 12 0V0a3 3 0 0 1 3-3h3', W, 5), l('M-11-11h8', W, 4), at(-1, 12, .4, drop('#4fc3f7'))), .95),
  'cream-cleaner': () => squeeze('#9adcf7', '#ff8f00', g(p('M-14-6C-6-9 6-3 14-6L12 12H-12z', '#ffd54f'), at(0, 3, .7, sparkle('#ff6f00'))), 1),
  'bin-bags': () => g(p('M24 12c5 0 5 3 9 5 7 4 11 12 10 20 0 5-4 8-9 8H14c-5 0-9-3-9-8-1-8 3-16 10-20 4-2 4-5 9-5z', '#3a3f4b'), p('M24 12c-3-4-8-5-10-10 5 1 7 2 10 5 3-3 5-4 10-5-2 5-7 6-10 10z', '#3a3f4b'), r(17, 10, 14, 4.5, 2.2, ORANGE), l('M13 27c-2 4-2 7-1 11M24 20v8M33 24c2 3 3 6 3 10', '#7d8596', 2.4)),
  'baking-paper': () => g(roll('#b9783a', '#7d4a1d', '#ecc893'), at(22, 31, .55, l('M-10 2C-10-8 10-8 10 2zM-6 2v6H6V2', '#7d4a1d', 3))),
  'aluminium-foil': () => g(roll('#aab8c4', '#6c7d8c', '#dce5ec'), l('M13 27l5 6M20 26l6 8M29 26l5 6', '#94a5b3', 2), at(9, 8, .6, sparkle('#4fc3f7')), at(34, 34, .5, sparkle('#4fc3f7'))),

  /* ---- hygiene ---- */
  shampoo: () => pump('#9b51e0', '#ffd54f', g(l('M-6-8c-6 8 2 9-2 17M0-8c-6 8 2 9-2 17M6-8c-6 8 2 9-2 17', W, 3))),
  'liquid-soap': () => g(l('M14 5h10v8', '#00897b', 4.5), r(18, 9, 12, 7, 2, '#00897b'), r(10, 15, 28, 30, 7, '#4dd0b1'), at(24, 30, 1.15, bubbles(W)), c(8, 13, 3, '#4dd0b1')),
  'face-toner': () => g(r(9, 3, 14, 10, 2.5, '#ff8a65'), r(3, 12, 26, 33, 6, '#ffb199'), at(16, 28, .85, face()), e(35, 38, 11, 7, PINK), e(35, 35, 11, 7, W), e(35, 35, 6.5, 3.6, '#ffd3c4')),
  'face-cream': () => creamJar('#f48fb1', '#c2185b', face()),
  'face-serum': () => dropper('#ef6c00', '#5d2c0c', face()),
  'eye-cream': () => creamJar('#9575cd', '#4527a0', eye('#7e57c2'), 1.1),
  'eye-serum': () => dropper('#29b6f6', NAVY, eye(), 1.05),
  toothpaste: () => g(l('M4 40L38 6', '#1e88e5', 5.5), p('M29 6L42 19l-4 4L25 10z', W), h('path', { d: 'M29 6L42 19l-4 4L25 10z', fill: 'none', stroke: EDGE, 'stroke-width': 1.2 }), l('M27 7c3-6 8-2 6 1 5-2 9 3 5 6', '#26c6da', 5), at(33, 35, .75, g(p('M-16-9l21-4v26l-21-4z', '#ff5a5f'), r(5, -5, 7, 10, 2, W), l('M-11-3h9M-11 3h9', W, 2.6)))),
  deodorant: () => g(aerosol('#26c6da', '#006978', g(l('M-8-4c5-5 8 3 16-2M-8 4c5-5 8 3 16-2', W, 3.2)), .9), ...[[39, 5], [44, 9], [38, 11], [44, 2]].map(([x, y]) => c(x, y, 1.7, '#26c6da'))),
  tissues: () => g(p('M14 25C10 14 17 12 18 4c5 5 8 1 13 3-2 7 5 9 2 18z', W), h('path', { d: 'M14 25C10 14 17 12 18 4c5 5 8 1 13 3-2 7 5 9 2 18', fill: 'none', stroke: EDGE, 'stroke-width': 1.7 }), r(3, 21, 42, 24, 4, '#42a5f5'), e(24, 23, 13, 3, NAVY), p('M14 23C12 17 16 14 18 9c4 7 9 3 13 5-1 4 3 6 2 9z', W), ...[[11, 36], [24, 36], [37, 36]].map(([x, y]) => at(x, y, .5, flower(W)))),
  'cotton-pads': () => g(...[36, 30, 24, 18].map((y) => g(e(24, y + 3, 19, 8, '#f06292'), e(24, y, 19, 8, W))), e(24, 18, 12, 4.5, '#f8bbd0'), e(24, 18, 9.5, 3.2, W)),
  pads: () => g(p('M18 5c4-3 8-3 12 0 3 3 2 9 2 12l10 3c3 2 3 7 0 9l-10 3c0 3 1 9-2 12-4 3-8 3-12 0-3-3-2-9-2-12L6 29c-3-2-3-7 0-9l10-3c0-3-1-9 2-12z', '#f06292'), r(18, 7, 12, 34, 6, W), at(24, 24, .5, flower('#f48fb1'))),

  /* ---- Asian ---- */
  'soy-sauce': () => bottle('#3b1f14', RED, '#fff3dc', g(c(0, 0, 9, RED), text(0, 5, 13, W, '醤')), .8),
  mirin: () => g(at(-6, 0, 1, bottle('#f0a92e', NAVY, NAVY, flower(W, '#f0a92e'), .7)), p('M27 29h20l-3 13a4 4 0 0 1-4 3h-6a4 4 0 0 1-4-3z', '#4f9fd8'), e(37, 29, 10, 3.6, W), e(37, 29, 7.8, 2.4, '#f0a92e')),
  'rice-vinegar': () => bottle('#f3e58c', TEAL, TEAL, riceBowl(), .75),
  'sesame-oil': () => bottle('#c9741a', YELLOW, YELLOW, seeds(), .8),
  gochujang: () => tub('#d32f2f', '#8e1b1b', g(e(0, 0, 15, 9.5, W), at(-1, -.5, .8, chilli())), .95),
  gochugaru: () => g(bowl('#37474f', g(p('M5 23C12 17 17 6 24 6s12 11 19 17c-6 7-32 7-38 0z', '#d7301f'), ...[[20, 13], [27, 12], [16, 19], [24, 18], [32, 19], [29, 24], [20, 24]].map(([x, y], i) => r(x, y, 3, 2, .8, i % 2 ? '#ffb199' : '#8e1b1b')))), at(25, 34, .8, chilli('#ff5a45'))),
  sriracha: () => g(p('M22 2h4l3 13H19z', '#43a047'), r(16, 13, 16, 5, 1.5, DARK), p('M16 18h16c3 3 4 6 4 10v13a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V28c0-4 1-7 4-10z', '#ff4a1c'), at(24, 32, .95, chilli(W)), l('M16 22c-1 2-1.5 4-1.5 6', SHINE, 2.4)),
  'tonkatsu-sauce': () => squeeze('#5a2a12', '#ffb300', g(e(0, 0, 12, 11, '#fff3dc'), ...[-6.5, 0, 6.5].map((x) => g(r(x - 2.8, -7, 5.6, 14, 2.4, '#d98324'), l(`M${x - .8}-4v2M${x + .8} 2v2`, '#ffd88a', 1.6)))), .95),
  'worcester-sauce': () => g(r(20, 2, 8, 6, 1.5, BLACK), p('M21 8h6v9c0 3 8 4 8 10v14a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V27c0-6 8-7 8-10z', '#4a1d10'), r(13, 25, 22, 15, 0, ORANGE), text(24, 38, 15, W, 'W'), r(20, 11, 8, 4, 0, ORANGE)),
  nori: () => g(p('M4 14L30 4l10 22L14 37z', '#2e6b45'), p('M8 19L34 9l10 22-26 11z', '#12402a'), l('M15 22l17-7M18 28l17-7M21 34l17-7', '#3f8a5c', 1.8), c(13, 35, 11, '#12402a'), c(13, 35, 8.5, W), c(13, 35, 3.8, '#ff7a4d')),
  shiitake: () => g(p('M27 30h9v10c0 5-9 5-9 0z', '#ead2ad'), p('M12 27h10v13c0 6-10 6-10 0z', '#f3e0c0'), e(33, 25, 13, 9, '#5f3a1f'), l('M29 23l9 4M38 21l-7 7', '#f3e0c0', 2.4), p('M2 24C2 11 9 5 18 5s17 6 17 19c-8 6-25 6-33 0z', '#7b4a26'), at(18, 16, 1, l('M-8-2L8 3M-5 6L5-7M-1-8L1 8', '#f7e6c8', 2.8))),
  'dark-soy-sauce': () => bottle('#17100d', YELLOW, YELLOW, g(c(0, 0, 9, BLACK), text(0, 5, 13, YELLOW, '醤')), .8),
  'oyster-sauce': () => bottle('#5a3320', BLUE, '#90caf9', g(p('M0 11C-12 7-13-5-6-10-1-13 7-11 10-6 14 1 9 9 0 11z', '#546e7a'), p('M0 7C-8 4-8-4-4-7-1-9 5-8 7-4 9 1 6 6 0 7z', '#fbf4ff'), c(1, 0, 3, '#c9b3dd')), .8),
  'fish-sauce': () => bottle('#e09a35', RED, RED, fish(W), .85),
  'shaoxing-wine': () => g(p('M14 14h20c8 5 10 12 8 20-1 7-5 11-9 11H15c-4 0-8-4-9-11-2-8 0-15 8-20z', '#a8552c'), p('M13 5c3-3 19-3 22 0l3 11H10z', RED), l('M12.5 12h23', YELLOW, 3), p('M24 18l12 12-12 12-12-12z', RED), text(24, 35.5, 15, '#ffe082', '酒'), l('M10 24c-1 4-1 7 0 10', SHINE, 2.4)),
  'chilli-oil': () => g(r(9, 12, 30, 33, 7, '#ff8f1f'), p('M9 26c5-3 10 2 15 0s10-2 15 0v12a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7z', '#a81f10'), r(11, 4, 26, 9, 2.5, BLACK), r(11, 10, 26, 3, 1, SHADE), ...[[15, 21], [23, 18], [31, 21], [14, 40], [22, 42], [33, 40]].map(([x, y]) => r(x, y, 3, 2, .8, y > 30 ? '#ffb74d' : '#c62828')), at(24, 32, 1, chilli('#ff6a55'))),
  doubanjiang: () => jar('#7d2412', YELLOW, g(...[[-7, -1, -25], [6, -5, 30], [2, 6, 0]].map(([x, y, a]) => g(e(x, y, 7, 5, '#c98436', a), at(x, y, 1, l('M-3-2h6', '#6d3f1e', 1.8), a)))), .85, '#ffe3b8'),
  doenjang: () => tub('#9a6532', YELLOW, g(e(0, 0, 15, 9.5, '#fff3dc'), ...[[-7, 1], [0, -3], [7, 1], [0, 5]].map(([x, y]) => g(c(x, y, 3.8, '#dba03a'), c(x - 1, y - 1, 1, W)))), .95),
  miso: () => bag('#e2ab62', g(l('M-4-7c-2-2 2-3 0-6M4-7c-2-2 2-3 0-6', W, 2.2), e(0, -1, 13, 4, '#fff0cc'), p('M-13-1H13C13 7 8 11 0 11S-13 7-13-1z', '#c62828'), r(-5, 10, 10, 3, 1, '#8e1b1b'), r(-5, -3, 4, 3, .5, W), c(4, -1.5, 1.6, GREEN)), 1, '#8a5a24'),
  tamarind: () => g(l('M40 5c-2 0-3 2-4 4M6 8c1-2 0-4-1-5', '#6b3a1e', 3), ...[[36, 13], [38, 22], [35, 31], [28, 38]].map(([x, y]) => c(x, y, 7.5, '#7a4522')), ...[[36, 13], [38, 22], [35, 31], [28, 38]].map(([x, y]) => e(x, y, 4, 4.5, '#4a1610')), ...[[8, 14], [10, 23], [16, 31], [24, 36]].map(([x, y]) => g(c(x, y, 7.5, '#8a4f28'), c(x, y, 6, '#b87440'), e(x - 2, y - 2, 1.5, 2.5, SHINE, 30)))),
  'coconut-milk': () => can('#29b6d8', g(c(0, 0, 11, '#6d3f1e'), c(0, 0, 8.2, W), c(0, 0, 4.5, '#cfe8ee')), 1),
  wasabi: () => tube('#66a832', '#1b5e20', g(c(0, 0, 12, W), p('M-8 6C-11 1-4 0-5-4-1-3 1-6 0-10 7-6 6-2 5 0 9 0 11 6 6 7H-6z', '#8bc34a'), l('M-3 3c3 1 5 0 6-2', DARK, 1.8)), .95),
  tahini: () => jar('#dbb579', '#6d3f1e', seeds('#ffe9bd'), .95, '#a0622a'),
  kimchi: () => g(r(9, 12, 30, 33, 7, '#d8361c'), r(11, 4, 26, 9, 2.5, GREEN), r(11, 10, 26, 3, 1, SHADE), ...[[18, 21, -15], [30, 27, 25], [18, 35, 10], [31, 38, -20]].map(([x, y, a]) => at(x, y, 1, g(p('M-8 4C-9-3-4-7 1-6 7-6 9-1 8 4 3 1-3 1-8 4z', '#ffe2ad'), l('M0-4V1M-4-2l1 4M4-3l-1 4', '#ff8a50', 1.6)), a)), ...[[27, 18], [12, 28], [24, 32], [36, 33], [24, 42]].map(([x, y]) => c(x, y, 1.5, '#66bb6a'))),
  wakame: () => g(l('M23 46C18 36 30 30 23 21S28 9 24 3', '#1b5e3a', 9), l('M13 46C6 38 16 33 9 25S14 16 9 10', '#2e8b57', 8), l('M35 46c7-8-3-13 4-21s-4-9 1-15', '#2e8b57', 8), l('M23 44C19 36 29 30 23 21S27 10 24 5', '#66bb8a', 1.8), l('M13 44C7 38 15 33 9 25S13 17 10 12M35 44c6-8-3-13 4-21', '#a5d6a7', 1.8)),
  dashi: () => sachet('#f0c04a', NAVY, g(at(0, -5, 1.05, fish(NAVY)), l('M-10 7c3-3 5 3 8 0M1 6c3-3 5 3 8 0M-5 12c3-3 5 3 8 0', '#c2703d', 2.6)), 1.05),
  udon: () => g(l('M15 24V9M21 25V8M27 25V7M33 24V7', '#e0b45c', 5.5), l('M15 24V9M21 25V8M27 25V7M33 24V7', '#fff0c4', 3.5), l('M4 11L45 6M5 6L45 3', '#a1462f', 2.6), bowl(NAVY, g(e(24, 22, 17.5, 6, '#d99a4a'), l('M12 22c3-4 6 3 9-1s6 4 9 0 4 0 6 1', '#fff0c4', 3.5)))),
  'rice-noodles': () => bag('#26a69a', g(r(-13, -10, 26, 20, 4, '#00796b'), l('M-10-6c4-3 6 3 10 0s6 3 10 0M-10-1c4-3 6 3 10 0s6 3 10 0M-10 4c4-3 6 3 10 0s6 3 10 0', W, 3)), 1, '#00695c'),
  'egg-noodles': () => g(c(24, 24, 21, '#d98a12'), ...[18.5, 14, 9.5, 5].map((s) => h('circle', { cx: 24, cy: 24, r: s, fill: 'none', stroke: '#ffd54f', 'stroke-width': 3 })), l('M5 20c8-6 14 2 20-6M20 43c2-8 12-6 21-13M9 35c7-1 9-7 8-13', '#ffe48a', 3), e(35, 36, 10, 8.5, EDGE), e(35, 36, 9, 7.5, W), c(35, 36, 4.5, '#ff9f1c')),
  'sushi-rice': () => bag('#ec5f94', onigiri(), 1.1, '#ad1457'),
  'rice-flour': () => paper('#5c9ded', riceBowl(NAVY), 1.05, NAVY),
  cornstarch: () => box('#8bc34a', g(c(0, 0, 12, W), at(0, 0, .95, corn())), 1),
  panko: () => bag('#1e88e5', g(p('M4-9l9-4-1 6 4 4-9 2z', RED), l('M-9 8L5-5', '#b5651d', 12), l('M-9 8L5-5', '#f0a03c', 9.5), ...[[-10, 6], [-6, 8], [-7, 3], [-2, 3], [-2, -2], [3, 0], [3, -6]].map(([x, y]) => c(x, y, 1.4, '#ffe9b0'))), 1.05, NAVY),
  'curry-roux': () => box('#d9480f', g(e(0, 2, 12.5, 10, W), p('M-9 2C-9-6 1-7 1 2S-2 9-4 9-9 7-9 2z', '#f1ead8'), p('M0-6C8-7 11-1 10 4 8 10 1 11-2 9 2 5-1-1 0-6z', '#8a4b12'), c(5, 0, 1.8, ORANGE), c(4, 5, 1.8, YELLOW)), 1.05),
  sesame: () => bowl('#a9713a', g(p('M7 23C13 17 17 9 24 9s11 8 17 14c-6 6-28 6-34 0z', '#e3bd72'), ...[[24, 13, 0], [19, 17, 30], [29, 17, -30], [15, 22, 50], [22, 21, -20], [28, 23, 25], [34, 22, -50]].map(([x, y, a]) => e(x, y, 1.7, 2.8, '#fff4d6', a)))),
  msg: () => shaker(RED, '#bcd6e8', RED, text(0, 5, 14, W, 'MSG'), .82),

  /* ---- not in the catalog, ready for new things ---- */
  'yellow-pepper': () => bell('#ffc21a'),
  radish: () => g(l('M24 17C21 9 16 5 11 5M24 17V4M24 17c3-8 8-12 13-12', GREEN, 4.5), p('M24 15c9 0 14 5 14 12S30 40 26 41l-2 6-2-6C18 40 10 34 10 27s5-12 14-12z', '#e91e63'), p('M16 38c5 2 11 2 16 0-2 2-4 3-6 3l-2 6-2-6c-2 0-4-1-6-3z', '#f8bbd0'), l('M15 24c0 4 1 6 3 8', SHINE, 2.8)),
  asparagus: () => g(...[[12, 8], [24, 3], [36, 8]].map(([x, y]) => g(l(`M${x} 44V${y + 8}`, '#7cb342', 7), p(`M${x} ${y}c5 5 5 9 3.5 13h-7C${x - 5} ${y + 9} ${x - 5} ${y + 5} ${x} ${y}z`, '#4a7d22'), p(`M${x - 3} ${y + 22}l6-3v5z`, '#4a7d22'))), r(6, 34, 36, 6, 3, '#7e57c2')),
  sprouts: () => g(p('M5 25h38l-4 16a4 4 0 0 1-4 3H13a4 4 0 0 1-4-3z', '#81c784'), l('M12 26c0-7-4-8-2-14M20 26c0-9 3-10 0-18M28 26c0-8-3-10 1-17M36 26c0-6 4-8 1-13', '#e6efc4', 3), ...[[9, 11], [20, 7], [30, 8], [38, 12]].map(([x, y]) => g(e(x - 3, y, 4, 2.5, GREEN, 30), e(x + 3, y, 4, 2.5, GREEN, -30)))),
  spread: () => tub('#ef6c57', '#ffe0b2', g(e(0, 0, 13, 7, '#ffe0b2'), l('M-8 1c4-6 6 4 9-1s4 2 7-1', '#c9532f', 2.6))),
  yeast: () => g(p('M6 19l9-7h28v18l-9 8H6z', '#b08a5e'), r(6, 19, 28, 19, 1.5, '#ead2ad'), p('M6 19l9-7h28l-9 7z', '#f6e6cb'), r(6, 24, 28, 9, 0, RED), text(20, 31, 7.5, W, 'DROŻDŻE')),
  spices: () => g(r(13, 3, 22, 10, 3, RED), ...[18, 24, 30].map((x) => c(x, 6.5, 1.3, W)), r(11, 12, 26, 33, 5, '#e6edf2'), r(11, 21, 26, 24, 5, '#d9480f'), r(11, 24, 26, 14, 0, W), at(24, 31, .6, g(p('M-10-4C-4-8 4-4 6 2 8 7 12 8 13 11 4 12-8 6-10-4z', RED), l('M-10-4c-2-2-2-4-1-6', DARK, 3)))),
  'baking-powder': () => g(paper('#ff8fab', g(p('M-9 1H9L6 11H-6z', '#8d5a34'), p('M-11 1C-12-6-5-6-4-10 1-14 6-9 6-6 12-6 13 1 9 1z', '#fff3dc'), c(0, -13, 2.5, RED)), 1, '#d81b60')),
  breadcrumbs: () => bag('#ffe3b0', g(p('M-9-9C-14-9-14-3-11-1V10H11V-1C14-3 14-9 9-9z', '#c77a30'), ...[[-5, -3], [2, -4], [6, 1], [-3, 4], [3, 6], [-7, 1]].map(([x, y]) => c(x, y, 1.5, '#ffe3b0'))), .95, '#c77a30'),
  pickles: () => jar('#c5dd8a', '#2e7d32', g(e(-6, 0, 4, 9, '#558b2f', -8), e(3, 0, 4, 9, '#689f38', 6), c(-6, -3, 1, W), c(3, 2, 1, W), c(-5, 3, 1, W)), .9),
  olives: () => jar('#a9bd62', '#33691e', g(at(-6, 1, .8, olive()), at(6, 0, .8, olive())), .9),
  'sauce-jar': () => jar('#ef6c00', '#ffd54f', g(at(-3, 2, .75, tomato()), at(8, -2, .5, leaf())), .95),
  sauerkraut: () => jar('#e9e2a8', '#8d6e63', g(c(0, 0, 10, '#9ccc65'), l('M0 10V0M0 0c-3-4-6-5-9-4M0 0c3-4 6-5 9-4', W, 2)), .8),
  'chocolate-spread': () => jar('#5a2d14', '#e08a3c', g(r(-9, -7, 18, 14, 2, '#5a2d14'), l('M-9 0H9M-3-7V7M3-7V7', '#c98a4b', 1.7)), .8, '#ffe0b2'),
  syrup: () => bottle('#c2185b', '#ffca28', '#ffe3ec', g(c(-4, 3, 5, '#d81b60'), c(5, 2, 5, '#ad1457'), at(1, -6, .45, leaf())), .72),
  'energy-drink': () => tin('#263b8f', p('M3-12L-8 2H-1L-3 12 8-2H1z', '#ffeb3b')),
  'soda-can': () => tin('#ff7a1a', g(c(0, 0, 9, W), c(0, 0, 7.5, '#ffa726'), l('M0-7V7M-6-3.5L6 3.5M-6 3.5L6-3.5', W, 1.6))),
  'chewing-gum': () => g(at(24, 24, 1, g(r(-21, -9, 42, 18, 3, '#26c281'), r(-21, -9, 11, 18, 3, '#e8f8f0'), at(4, 0, .75, leaf(W))), -20)),
  'protein-bar': () => g(at(24, 24, 1, g(p('M-22-9l4 3-4 3 4 3-4 3 4 3-4 3h30V-9z', '#ff6f3c'), p('M6-8h13a3 3 0 0 1 3 3V5a3 3 0 0 1-3 3H6z', '#5a2d14'), l('M11-3v5M16-3v5', '#9a5a30', 2.4), text(-6, 4.5, 13, W, 'P')), -18)),
  'ready-meal': () => g(r(3, 10, 42, 30, 6, '#37474f'), r(7, 14, 20, 22, 3, '#fff3dc'), r(29, 14, 12, 10, 2.5, '#66bb6a'), r(29, 26, 12, 10, 2.5, '#ff8a3c'), e(17, 25, 7, 5, '#b5562b'), l('M13 24c3-1 5-1 7 0', SHINE, 2)),
  'cat-litter': () => bag('#8d6bd1', g(p('M-12 3H12L9 11H-9z', '#ffd54f'), e(0, 3, 12, 3, '#e8dcc4'), p('M-7-1C-8-9-6-12-4-9H4C6-12 8-9 7-1z', W), c(-3, -5, 1.3, BLACK), c(3, -5, 1.3, BLACK))),
  toothbrush: () => g(l('M7 42L36 13', '#8e44ad', 6), p('M31 9L40 18l-3.5 3.5L27.5 12.5z', '#8e44ad'), ...[0, 1, 2].map((i) => l(`M${31 + i * 3} ${8 + i * 3}l5-5`, i % 2 ? W : '#4fc3f7', 3.2)), l('M12 34l5-5', W, 2.4)),
  mouthwash: () => bottle('#4dd0c4', '#00695c', W, g(c(0, 0, 10, TEAL), at(0, 0, .68, tooth())), .75),
  'dental-floss': () => g(r(8, 14, 28, 30, 7, '#29b6f6'), r(8, 14, 28, 9, 5, '#0277bd'), at(22, 33, .8, tooth()), l('M30 14c2-10 12-8 10 0s-6 10-1 16', '#90a4ae', 2.2)),
  'body-lotion': () => g(l('M16 5h9v6', '#ff8a65', 4), r(19, 9, 12, 6, 2, '#ff8a65'), r(11, 14, 26, 31, 7, '#ffe0d3'), at(24, 30, 1, heart('#ff7043'))),
  'hand-cream': () => tube('#ff9dbb', PINK, flower(W, '#ff7043'), 1),
  sunscreen: () => tube('#ff9f1c', '#1e88e5', sun(W, '#ffd54f'), .85),
  'wet-wipes': () => g(wrapPack('#4dc3e8', drop(W)), p('M17 17c-2-7 3-6 4-12 4 5 8 1 11 4-2 4 1 5-1 9z', W), h('path', { d: 'M17 17c-2-7 3-6 4-12 4 5 8 1 11 4-2 4 1 5-1 9', fill: 'none', stroke: EDGE, 'stroke-width': 1.5 })),
  diapers: () => g(p('M4 11h40v9c-9 1-13 8-13 18H17C17 28 13 21 4 20z', W), h('path', { d: 'M4 11h40v9c-9 1-13 8-13 18H17C17 28 13 21 4 20z', fill: 'none', stroke: '#7cb8e6', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }), r(3, 11, 9, 6, 2, '#ffca28'), r(36, 11, 9, 6, 2, '#ffca28'), at(24, 22, .65, heart('#64b5f6'))),
  'cotton-buds': () => g(r(3, 5, 42, 38, 7, '#00897b'), ...[12, 24, 36].map((x) => g(l(`M${x} 14V34`, '#80deea', 3.4), e(x, 14, 4.4, 6, W), e(x, 34, 4.4, 6, W)))),
  'nail-polish': () => g(p('M20 3h8l2 18H18z', BLACK), r(12, 21, 24, 24, 6, '#e91e63'), l('M17 27v11', SHINE, 3)),
  'insect-spray': () => aerosol('#2e7d32', RED, g(e(0, 2, 4, 7, BLACK), c(0, -6, 3, BLACK), l('M-4 0l-6-4M4 0l6-4M-4 4l-6 1M4 4l6 1', BLACK, 1.8), l('M-10-10L10 10M10-10L-10 10', '#ff5252', 2.6))),
  'air-freshener': () => aerosol('#5bb947', '#ab47bc', flower(W), 1),
  matches: () => g(...[14, 22, 30].map((x, i) => g(l(`M${x} 26V${9 - (i % 2) * 3}`, '#e8c48a', 3.4), e(x, 8 - (i % 2) * 3, 3, 4, RED))), r(5, 20, 36, 24, 3, '#1e64c8'), r(5, 36, 36, 8, 2, '#6d3f1e'), at(23, 28, .6, p('M0 11C-9 9-8 0-2-4-2 0 1 0 1-11 9-4 11 8 0 11z', '#ffb300'))),
  'cling-film': () => g(roll('#4dd0e1', '#00838f', '#d5f5fa'), l('M14 27l4 5M24 26l5 7', W, 2.4)),
  'freezer-bags': () => g(p('M6 9h36v31a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z', '#bfe6fa'), r(4, 5, 40, 6, 2, '#1e88e5'), r(33, 3, 7, 10, 2, RED), at(24, 28, 1.1, snow('#1e88e5'))),
  'rubber-gloves': () => g(p('M13 24L8 12c-1-4 4-5 5-2l4 8-1-13c0-4 6-4 6 0l1 12 1-13c1-4 6-3 6 0l0 13 3-9c1-4 6-3 5 1l-3 16c4-3 8-1 6 2l-9 10H15c-2-5-2-9-2-13z', '#ffc21a'), r(13, 35, 21, 10, 3, '#f08c00')),
  cloths: () => g(p('M5 14l28-8 10 26-28 9z', '#26c6da'), p('M9 21l27-6 7 21-27 8z', '#ec5f94'), l('M16 25l19-4M18 31l19-4M20 37l19-4', W, 2.2)),
  'stain-remover': () => jug('#e91e63', YELLOW, g(c(0, 0, 8, W), c(9, -6, 2.5, W), c(-9, 7, 2.5, W), c(8, 8, 2, W)), .95),
  'washing-powder': () => box('#1e88e5', g(c(0, -3, 11, W), at(0, -3, .8, shirt(ORANGE)), at(0, 13, .45, sparkle())), 1),
  'laundry-capsules': () => g(...[[15, 16, '#7e57c2'], [33, 18, '#ec407a'], [23, 34, '#26a69a']].map(([x, y, f]) => g(r(+x - 11, +y - 10, 22, 20, 8, '#cfe9fb'), e(+x - 3, +y, 6, 7, '#1e88e5'), e(+x + 4, +y, 5, 7, String(f)), l(`M${+x - 6} ${+y - 5}c1-1 2-2 4-2`, W, 2)))),
  'toilet-block': () => g(l('M14 22V9a4 4 0 0 1 4-4h11v6', '#607d8b', 4), r(5, 20, 38, 22, 9, '#90caf9'), ...[[13, '#1565c0'], [24, '#00a27f'], [35, '#e91e63']].map(([x, f]) => c(+x, 31, 6, String(f)))),
  soil: () => bag('#6d4326', g(e(0, 9, 11, 4, '#3b2314'), l('M0 8V-5', '#8bc34a', 3), at(5, -6, .6, leaf('#8bc34a')), h('g', { transform: 'translate(-5 -4) scale(-.55 .55)' }, leaf('#8bc34a'))), 1.05, '#43a047'),
  charcoal: () => paper('#2f3440', p('M0 12C-12 10-10-1-3-6-3-1 1-1 1-13 10-6 13 9 0 12z', '#ff7a1a'), 1, '#ff7a1a'),
  cigarettes: () => g(r(8, 14, 24, 31, 2.5, RED), r(8, 14, 24, 10, 2.5, W), ...[12, 19, 26].map((x, i) => g(r(x, 5 - (i % 2) * 2, 5, 12, 1, W), r(x, 3 - (i % 2) * 2 + 1, 5, 5, 1, ORANGE))), h('rect', { x: 8, y: 14, width: 24, height: 31, rx: 2.5, fill: 'none', stroke: '#a92321', 'stroke-width': 1.2 }), l('M38 41V21', '#e8a33a', 5), l('M38 20v2', RED, 5)),

  /* plain packages, for anything else */
  bottle: () => bottle('#26a69a', '#00695c', W, sparkle('#26a69a'), .6),
  jar: () => jar('#ff9e40', '#c62828', heart('#ff7043'), .7),
  can: () => can('#ef5350', g(r(-15, -5, 30, 10, 0, W), at(0, 0, .5, heart())), 1),
  box: () => g(p('M4 15l20-9 20 9v21l-20 9-20-9z', '#d39a55'), p('M4 15l20 9 20-9v21l-20 9-20-9z', '#c08340'), p('M24 24l20-9v21l-20 9z', '#a56a2b'), p('M13 11l20 9v7l5-2v-7L18 8.7z', '#f2d49b')),
  bag: () => bag('#ab47bc', sparkle(W), 1),
  tub: () => tub('#5c9ded', YELLOW, heart(W)),
  spray: () => spray('#66bb6a', '#2e7d32', sparkle(W), .85),
  tube: () => tube('#4db6ac', '#ff7043', sparkle(W), .85),

  /* ---- buttons and tabs ---- */
  'ui-list': () => g(r(7, 6, 34, 39, 6, '#2f9e6e'), r(11, 11, 26, 30, 3, W), r(16, 2, 16, 9, 3.5, '#ff8a3c'), ...[18, 26, 34].map((y, i) => g(l(`M14.5 ${y}l2 2 3.5-4`, [RED, BLUE, PURPLE][i], 2.6), l(`M24 ${y}h9`, '#7a94a6', 3)))),
  'ui-home': () => g(r(33, 6, 6, 12, 1, '#a1462f'), r(9, 20, 30, 24, 2.5, '#ffe2b0'), p('M24 3L3 22l3 4 18-15 18 15 3-4z', RED), r(19, 28, 10, 16, 1.5, '#8d5a34'), c(26.5, 36, 1.3, YELLOW), r(12, 25, 5, 6, 1, '#4fc3f7'), r(31, 25, 5, 6, 1, '#4fc3f7')),
  'ui-settings': () => g(...[0, 45, 90, 135].map((a) => at(24, 24, 1, r(-5, -21, 10, 42, 3, '#5b87ad'), a)), c(24, 24, 15.5, '#5b87ad'), c(24, 24, 7, '#ffb547')),
  'ui-text': () => g(p('M9 5h30a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H24L12 45V35H9a6 6 0 0 1-6-6V11a6 6 0 0 1 6-6z', '#3d8fe0'), l('M12 15h24M12 24h15', W, 4)),
};
