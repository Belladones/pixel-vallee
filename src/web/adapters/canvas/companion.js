import { palettes } from "../../domain/companions.js";

// Chaque calque utilise la même grille de 52 × 44 pixels, ancrée aux pieds.
// a–d suivent la teinte choisie. Les yeux, le pelage et les objets gardent leurs pigments.
const pigments = {
  i: "#302036",
  k: "#4b3045",
  n: "#303246",
  s: "#4a5169",
  u: "#67738b",
  z: "#b7ccda",
  w: "#fffaca",
  e: "#fff1de",
  y: "#ffcf64",
  g: "#d67b37",
  h: "#924535",
  r: "#bc4052",
  p: "#ff9480",
  f: "#ffcf9c",
  v: "#b87269",
  m: "#974f59",
  t: "#8cffdc",
  j: "#458e76",
  l: "#a6db72",
  o: "#f28b50",
  q: "#96547a",
};

function bard({ stamp, eye, bob, wave, step, sleep, scarf, phase }) {
  // Queue, cape et bottines
  stamp(
    12,
    21,
    `
....aaaaaaabbbbbbb
...abbcccccccbbbbba
..abcccccccbbbbbbbaa
.abccccccbbbbbbbbbaa
.abccccbbbbbbbbaabba
abcccbbbbbbbaaaabbba
abcbbbbbbbaaa..abbbba
abbbbbbbaaaa...abbbbaa
.abbbbaaa......aabbbbaa
..aaaa.......aaaaaabbbbaa
..nnnnnnnnnnnnssssnnnnnnnnnnn
.nnnnnnssssnnnssssssssssuuss
.nsssssnnnnnnnnnnssssszzzz
nsssssnnnnnnnnnnnnnzzzz
.nnnnnnnnnnnnnnnnnn`,
  );
  const boot = `
.hhhhnnn
hggghsssn
hghohsssn
.hhghssn
..hhnnn`;
  stamp(7, 33 + step, boot);
  stamp(22, 36 - step, boot);
  stamp(
    11,
    3 + bob,
    `
.....nn
....nsun..bbbbbbb
....nssnbbcccdddcbb
....anbbccddcccccccb
...abbccddccccccccccb....nnnn
..abccddcccccccccccccb.nnsssn
.abccccccccccccccccccbnsssusn
abccbbbaaaaaabccccccbnssuusn
abcbaannnnnnnaabcccbnsssusn
abaannsssssssnnaaabannsssn
.aansssssssssssnnabbannnn
.nsssssssssssssssnaabbaa
nsssssssssssssssssnaabbaa
nssssssssssssssssssnabbba
nssssssssssssssssssnaabba
nssssssusssssssssssnaabba
nssssssssssssssssusnababa
nssnssssnssssssssuunnabba
.nssssssssssssssuzznaabba
.nzssnnssssnnsszzzznabbba
..nzzzznnnnzzzzzzznabbba
...nzzzzzzzzzzzuunaabba
....nnuzzzzzzuunnabbaa
......nnnnnnnnaaaaaa`,
  );
  eye(13, 16 + bob, "t");
  eye(24, 18 + bob, "t");
  scarf(15, 26 + bob);
  stamp(
    14,
    18,
    `
.........................hhhh
....................ww.hhoogh
....................hhhoogghhw
...................hhoogghh
..................hhgghhh
................nhfehh.w
...............nhfehiuun
.............nhhfehssun
......hhhhh.hhfefhissnn
....hhyyyyyhhfefhinnn
...hoywwyyhhfefh
..hoyyyyhhfefhh
.hoyyyhhifefhh
hoyyyhiifefhyh
hoyyyhiifhhyo
hoyyyyhhhyyoh
hgooyyyyyyoh
.hggooooogh
..hhgggghh
....hhhh`,
  );
  stamp(
    14,
    28 + wave,
    `
.aannnn
abbnssusn
acnssusssn
abnssssnsn
.annsnsnn
...nnnn`,
  );
  if (!sleep && phase % 36 < 25)
    stamp(
      43,
      13 - Math.floor((phase % 36) / 4),
      `
.yy
.yyy
.y
.y
yy
yy`,
    );
}

function ranger({ stamp, eye, wave, bob, step, scarf }) {
  stamp(
    26,
    14 + wave,
    `
............wwwww
..........wwwwwww
.........wwwwwwwww
........wwwwwwwwww
.......oowwwwwwwwww
......ooooowwwwwwww
.....oooooowwwwooww
...oooooooooowwoooo
..oooooooooooowoooo
.ooooooooooooooooov
ooooooooooooooooovv
ooooooofoooooooovvv
ooooooooooooooovvv
oooooooooooooovvvm
vooooooooooovvvvm
mvoooooooovvvvmm
.mmvvvvvvvvvmm
...mmmmmmmm`,
  );
  stamp(
    13,
    25,
    `
...oooooooooo
..wooooooooooo
.wwoooooooooooo
wwwwoooooooooooo
wwwwwfoooooooooo
fwwwwfooooooooov
vfwwvooooovoooom
.vvvvoooovvooovm
..mmmmmmmmmmmmmm`,
  );
  for (const [x, y] of [
    [15, step],
    [20, -step],
    [26, step],
    [30, -step],
  ])
    stamp(
      x,
      33 + y,
      `
voo
moo
kkk
kkk`,
    );
  scarf(14, 26 + bob);
  stamp(
    6,
    4 + bob,
    `
.......m..............mm
......mom............mfo
......momm....bbbbbbmwwom
......moovmbbccccccmwwwom
.....mmovvbcdddddcmwwwwom
....bbbbbccddddccbmwwffom
..bbcccddccddccccbmfffoom
.bccddddcccccccccbbmmmmb
bbccccccccccccccccbbbbbjj..jj
abbbbbbcccccccccccccbbjlljjlj
aabbaaabbbcccccccccccbbjljljj
aaabmmmmmabbccccccccccbbjjjb
.aamvooovvmaabbccccccccbbbb
..amoooooovvvmaabbccccccbb
...mooooooooovvvmaabbbccccbb
...moooooooooooovmmmaabbbcccb
...mooooooooooooooovmmaaaaaaa
...mwoowwwooooooooovvvaaaa
...mwwwwwwwwwooowwwwfmm
....mwwkkwwwwwwwwwwfm
.....mwwwwwwwwwwwwfm
......mfwwwwwwwwwfm
........mmfffffmmm
..........mmmmm`,
  );
  eye(11, 18 + bob);
  eye(19, 19 + bob);
}

function scholar({ stamp, eye, bob, wave, step, scarf }) {
  stamp(
    14,
    22,
    `
.....bbbbbbbbbbba
....bcccccbbbcccba
...bcccccbbbbccccba
..bcccccbbbbbcccccba
.bccccccbbbbbcccccba
.bccccccbbbbbbccccba
.bccccccbbbbbbbcccba
bcccccbbbbbbbbbcccbba
bcccccbbbbbbbbcccbbba
bccccbbbbbbbbbbccbbba
bccbbbbbbaabbbbbbbbba
bbbbbaaaabbaaaabbbbba
aaaayyyaaaaaaayyyyaaaa
...hhhhh.....hhhh`,
  );
  stamp(15, 35 + step, "hhggg\nhhggg\nkkkkk");
  stamp(27, 35 - step, "hhggg\nhhggg\nkkkkk");
  stamp(
    11,
    4 + bob,
    `
...........cccccccc
........cccddddddccccc
......ccdddddcccccccccc
.....ccddcccccccccbbcccc
....ccddcccccccbbbccccccc
...ccddcccccbbbcccdddccccb
..ccddcccbbbccccdddccccccb
.bcccccbbccccdddcccccccccb
.bcccbbcccccbbggggggcccccb
bbccbbccbbgggfyffgggggbcccb
bcbbccbbggyyyffyfygggggbccb
.bbccbggyyffggyyfgggghggbbc
.bcbgggyggggffgggfggghhggbb
.bgghhgggfffffggfffffhggghb....ff
.hghffffffffffgffffffhggghh..fff
.hghfffffffffffffffffhggghhfffv
.hhffffffffffffffffffhggghffvv
.hhffffffffffffffffffhggghvv
..hfffffffffffffffffvhggghh
..hvffffffffffffffffvhhgghh
...vvffffffffffffffvvhhggh
....vvffwwwwffffffvvv.hhh
......vvvvvvvvvvvvvv
.........vvvvvv`,
  );
  stamp(
    27,
    4 + bob,
    `
.........ll
....ll..lll
...llljllj
...jlljlj
....jjjj`,
  );
  const lens = `
...gggggg
..gwwwwwwg
.gwweeeeeeg
gwwweeeeeefg
gwweeeeeeeeg
geeeeeeeeeeg
geeeeeeeeeeg
gfeeeeeeeefg
.geeeeeeeeg
..gffffffg
...gggggg`;
  stamp(8, 16 + bob, lens);
  stamp(22, 16 + bob, lens);
  stamp(20, 21 + bob, "gg\n..\nkk");
  eye(14, 21 + bob, "j");
  eye(25, 21 + bob, "j");
  scarf(16, 27 + bob);
  stamp(
    13,
    28 + wave,
    `
hhhh............hhhh
hwwwweee....eeewwwwh
hgggggwwweewwggggggh
hrrrhhhggggghhhrrrrh
hrrryrrrghhgrrryrrrh
ffrrrrrrghhgrrrrrrff
ffrryryrghhgrryrrrff
.hhhhhrrghhgrrhhhhh
......hhhhhhhh`,
  );
}

function witch({ stamp, eye, bob, wave, step, scarf, spark }) {
  stamp(
    17,
    15,
    `
.....hhhhhhhhhhhh
....hhgggggggghhhh
...hhgggggghhhgghhh
..hhgghhhghhhhggghh
.hhggghhhhhhhhgghhhh
.hggghhhhhhhhggghhhhhh
.hhghhhhhhhhhhgggghhhh
..hhhhhhhhhhhhhgggghh
....hhhhhhhhhhhhgghh
.....hhhhhhhhhhghhhh
.......hhhhhhhhhhhhh
.........hhhhhhhhhhh
...........hhhhhhh`,
  );
  stamp(
    10,
    32 + step,
    `
....vvfff
...vfffv
.rrfffv
rrrvvv
.rr`,
  );
  stamp(26, 33 - step, "vvff\n.vff\n..fff\n...rrr\n...rrr");
  stamp(
    11,
    18,
    `
.ff.................ff
.ff................fff
.ccc..............ccc
.bccc............cccb
.bcccc..........ccccb
..bccccbb....bbcccccb
..bbccccccccccccccbb
...bbccccccccccccbb
....bbbccccccccbbb
.....bbcccycccbbb
.....bcccywyccbb
....bcccccyccccbb
...bcccccccccccbb
..bcccbccccbccccbb
.bcccbbccccbbcccbb
.bbbbbbbccbbbbbbbb
..aaaaabbbbaaaaaa`,
  );
  scarf(18, 24);
  stamp(
    14,
    12 + bob,
    `
....hhhhhhhhhh
..hhggggggggghh
.hgggggggggggghh
hgggggggghhhggghh
hggggghhhvvvhhggh
hggghhfffffffvhgh
hgghffffffffffhgh
hghfffffffffffhgh
hhvffffffffffvhgh
.hvppffffffppvhgh
.hvfffffrffffvhgh
..vvffffffffvhhgh
...hvvvvvvvvh.hhh`,
  );
  eye(17, 20 + bob);
  eye(24, 20 + bob);
  stamp(
    6,
    3 + bob,
    `
..................cccccbb
.................ccddddccbb
...............cccddccbbbabb
..............ccddcccbbba.aa
.............ccddcccbbba...y
............ccdccccbbba...ywy
...........bccccccbbbba....y
..........brrrrcccccbbb
.......bbbbrrrrorrrrrrb
....bbbccccbbborrrrrrrrb
..bbccccccccccbbbyyybbbbb
.bccbbbbbbbbccccbywyccccbbb
bcbbrrrrrrrbbbbccyyyccccccbbb
bbrmmmmmrrrrrrbbbcccccccccccbb
arrr.........rrrmbbbbbcccccccbb
.ar..............mmmrrbbbbbbbbbb
....................mmrrrraaaaaa`,
  );
  stamp(
    40,
    13 + wave,
    `
...d
..dc
.cccc
dwwcdc
dccwcc
.bccb
..bb`,
  );
  spark(37, 12 - wave);
  spark(45, 10 + wave);
}

function fairy({ stamp, eye, bob, wave, scarf, spark }) {
  const flap = wave;
  stamp(
    3 + flap,
    9 + wave,
    `
wwwww
wttttwww
wttwwwttww
.wttttwwttww
.wtwwtttwwttw
..wttwwtttwttw
...wtttwwttwttw
....wwtttwwttttw
......wwttttwwttw
........wwwttttttw
...........wwwwwww
...........wwttttw
.........wwtttwttw
.......wwtttwwttw
......wttwwwttww
....wwwwwwwwww`,
  );
  stamp(
    19,
    29,
    `
.......vffvffv
......vffvffv
.....vffvffv
....vffvffv
...vffvffv
..vffvffv
..vffvff
..qq.qq`,
  );
  stamp(
    13,
    18,
    `
.........cccccccc
........dwwwwwwdd........f
.......dwwwwwwwddff....ff
......ffwwwwwwwwcffffff
.....ff.ccwwwccc..vvv
...fff..cccccbb
.ffff..ddyyyydcd
ff...dddwwwwwwddd
...ddwdwwdwwdwwcdd
..dcwdwwddwwwdwwccd
.dcwdwwddwwwwddwwccd
ccwdwwwddwwwwdddwwccd
..cccccddwwwddccccc
......ccdddddcc`,
  );
  scarf(21, 19);
  stamp(
    14,
    3 + bob,
    `
....pppp
..ppffffp
.pffwwwfpp
.pffwfpppp
.pppppmyyyyyyyy
..ppmyyfffffwwyyy
...myyffwwwfffffyy
..myyffwwfffwwfffyy
..myfffffyyffwffyfy
.myyfffyyffyyffyyfy
.myyffyffyyvyyyvyyy
.myyyyfyvfffffvffy
..myyfyfffffffffff
..myyyffffffffffff
ffmyyyffffffffffff
.vvmyyffppffffffpp
...myyffffffffqfff
....myvffffffffff
.....mvvvvvvvvvv`,
  );
  eye(24, 15 + bob);
  eye(30, 15 + bob);
  for (let i = 0; i < 8; i++) stamp(37 + Math.floor(i / 2), 20 - i, "qq");
  spark(41, 11, 2);
  spark(46, 8 + wave);
  spark(38, 7 - wave);
  spark(11, 29 + wave);
}

function knight({ stamp, eye, bob, wave, step, scarf }) {
  stamp(
    27,
    20 + wave,
    `
...........z...zz
..........zzzzzzu
.........zzzzzzzuu
.........zzzzzzuuuu
........uuzzuuuuuus
.......uuuuuuuuuus
.....ssuuuuuuuuuss
...sssssuuuuuuss
..ssssssssssss
.sssssssssss
.nnnnnnnnn`,
  );
  stamp(
    15,
    23,
    `
...nnsuuuuussn
..nszzzzuuuuussn
.nszwwzzuuuuuussn
nssuuuuzuuuussssn
nssssssussssssnnn
.nnnnnnyyyynnnssn
.nsssssynnysuusnn
.nsssssnyynssssn
.nnnnnnnnnnnnnnn`,
  );
  for (const [x, y] of [
    [15, step],
    [26, -step],
  ])
    stamp(x, 31 + y, "..sssuu\n..sssuu\n..gggyy\n.nsssss\nnnnnnnn");
  stamp(
    10,
    4 + bob,
    `
...n.................nn
...sn...............nsn
...sun.............nusn
...suun......uu...nzuus
...szuus..u.uuu..nzwwus
...szwzzuuuuuuuunzwwzus
...szwwzuuuuuuuuzwwzzus
...szzzuuzzzzuuzuzzzuss
...ssuuuzzzzzuuuuuuusss
..sssuuzzzuuuuuuuuussss
..ssuuuuuuuuusssuuuusss
..sssssssssssssuuuuussss
.sszzuussssuzzzzsssuussss
.ssszzusssuzzsssssssssuuss
ssssssusssuussssssssss
...ssuuzzzzzussszzzzuuss
..szzzzwwwzzzzzwwwwzzuuss
.zwwnnnwwwwwwwwwwwzzz
.zzwwnwwwwwwwwwwwzzzzzz
..zzzwwwwwwwwzzzzzuuu
.....zzzzzzzzzzzzzu
........zzzzzzzz`,
  );
  eye(14, 17 + bob, "y");
  eye(22, 17 + bob, "y");
  stamp(
    13,
    25 + bob,
    `
ccccccccccccccccccccc
bccccccccccccddddddccccc
.bbbbccccddddccccbb..bccccc
....bbbbbbbbbbbb......bbbbb`,
  );
  scarf(14, 26 + bob);
  stamp(
    25,
    27,
    `
....yyyy
yyyyccccyyyy
ybccccccccby
ybcccdccccby
ybccdwdcccby
.ybbcddccby
.ybbcdccbby
..ybbcccbby
...ybbbbby
....ybbby
.....yyy`,
  );
}

function count({ stamp, eye, bob, wave, step, scarf }) {
  stamp(
    17,
    19,
    `
.bbb...............bbbbb
.bccbb..........bbbccccb
.bccccbb.....bbbccccccb
..bccccbbbbbbcccccccbb
...bcccccccccccccccb
....bccccccccccccbb
....bbbbbbbbbbbbbb
....iiiiiiiiiiibbb
...iiieeeiiiiiibbcb
..iiiieyeiiiiibbbccb
..iiiieeeiiiiibbbcccb
.iiiiiieiiiiiibbbbcccb
.iiiiiiiiiiiiibbbbcccb
iiiiiiiiiiiiiibbbbbcccb
.iiiiiiiiiiiiibbb..bbccb`,
  );
  for (const [x, y] of [
    [18, step],
    [26, -step],
  ])
    stamp(x, 33 + y, "..nnn\n..nnn\n..yyy\n.nnnn\niiiii");
  stamp(
    12,
    5 + bob,
    `
........nnnnnnnn......nn
.....nnnssuuuusnnnnnnnn
...nnssuuuuusssssnnnn
..nssuuuusssnnnnnnnnnn
.nssuussssnnnnnnnnnssnn
.nsuusssnnnssssssssssnnn
nsuusssnnnnnsssuuuusssnnn
nssssnnnssnnnnsssssnnssnn
nssnnnnssnnennnnssnnnnnnn
nsnnnnssnnewwennnnnnnnnnn
nnnnnnnneewwwwennnnnnnnnn
nnnnnneewwwwwwweennssnnnn
nnnneeewwwwwwwwweennnnnnn..ee
nneewwwwwwwwwwwwwwennnnnnee
.neewwwwwwwwwwwwwwennnnee
.neewwwwwwwwwwwwwwennnee
..eeppwwwwwwwwwpppennny
..eewwwrrrrrwwwwwweenn
...eewweereewwwwwenen
....eewwwwwwwwweenn
......eeeeeeeee`,
  );
  eye(16, 18 + bob, "r");
  eye(25, 18 + bob, "r");
  scarf(18, 26 + bob);
  stamp(
    35,
    10 + wave,
    `
nnn.........nnn
.ssssn...nssss
.sbbbsnsnsbbbs
..bbbnsssnbbb
..b.bnynynb.b
......nnn`,
  );
}

const artists = [bard, ranger, scholar, witch, fairy, knight, count];
const outlines = [
  "#171826",
  "#642931",
  "#1a4440",
  "#382439",
  "#935478",
  "#25223e",
  "#22192e",
];

export function createCompanion({ r, oval, star, animation }) {
  const width = 52,
    height = 44;
  const pixels = new Array(width * height);
  const motifs = new Map();
  function stamp(x, y, art) {
    let rows = motifs.get(art);
    if (!rows) {
      rows = art.trim().split("\n");
      motifs.set(art, rows);
    }
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (
          c !== "." &&
          x + i >= 0 &&
          x + i < width &&
          y + j >= 0 &&
          y + j < height
        )
          pixels[(j + y) * width + x + i] = c;
      }
    });
  }
  return function pet(x, y, kind, color, custom = true, preview = false) {
    const { state, tick, walking, sleeping, party } = animation();
    kind ??= state.kind;
    color ??= state.color;
    const [, a, b, c, d] = palettes[color];
    const colors = { ...pigments, a, b, c, d };
    if (kind === 1) {
      Object.assign(colors, {
        a: "#293863",
        b: "#31598c",
        c: "#379ac1",
        d: "#62e6dc",
      });
      if (color !== 2) Object.assign(colors, { o: c, v: b, m: a });
    }
    const sleep = !preview && sleeping,
      phase = tick + kind * 7;
    const wave = sleep ? 0 : Math.round(Math.sin(phase * 0.28));
    const bob = sleep ? 1 : Math.round(Math.sin(phase * 0.19));
    const step = !preview && walking ? wave * 2 : 0;
    const ink = outlines[kind];
    function eye(x, y, iris = "k") {
      if (sleep || phase % 63 < 3) return stamp(x, y + 1, "iii");
      stamp(x, y, "iii\nwi" + iris + "\ni" + iris + iris);
    }
    function spark(x, y, size = 1) {
      if (phase % 20 < 5 && size === 1) return stamp(x, y, "w");
      stamp(x - 1, y - 1, ".w\nwyw\n.w");
      if (size === 2)
        stamp(x - 3, y - 3, "...w\n...w\n...y\nwwywyww\n...y\n...w\n...w");
    }
    function scarf(x, y) {
      if (custom && state.scarf)
        stamp(
          x,
          y,
          "rrrrrrrrrrrrr\n.mmmrrrrrpprrrr\n..........rmr\n..........rpr",
        );
    }
    pixels.fill(null);
    artists[kind]({ stamp, eye, scarf, spark, bob, wave, step, phase, sleep });
    const top = [4, 5, 5, 4, 4, 5, 6][kind] + bob;
    if (custom && state.hat === 1)
      stamp(21, Math.max(1, top - 3), "ll...ll\njll.llj\n.jjjjj\n...j");
    if (custom && state.hat === 2 && kind !== 3)
      stamp(
        13,
        Math.max(1, top - 4),
        "...ccccccc\n..ccddbb\n.cccbbb\n.cccbb\n.yyyyyy\nbccccccbb\naaaaaaaaaa",
      );
    if (custom && state.hat === 3)
      stamp(26, top + 3, "pp...pp\nprr.rrp\nrrryrrr\nrrr.rrr\nrr...rr");
    x = Math.round(x);
    y = Math.round(y);
    oval(x, y, kind === 4 ? 7 : 12, 2, "#291b4547");
    // Aligner les appuis de chaque silhouette sur le sol de la chambre.
    y += [-1, 3, 2, 1, 0, 0, 1][kind];
    if (kind === 4 && !sleep) y -= 1 + wave;
    if (custom && !preview && party > 0)
      y -= Math.round(Math.abs(Math.sin(tick * 0.6)) * 3);
    for (let j = 0; j < height; j++)
      for (let i = 0; i < width;) {
        const idx = i + width * j,
          cell = pixels[idx];
        const border =
          !cell &&
          (pixels[idx - 1] ||
            pixels[idx + 1] ||
            pixels[idx - width] ||
            pixels[idx + width]);
        if (!cell && !border) {
          i++;
          continue;
        }
        let n = 1;
        if (cell) while (i + n < width && pixels[idx + n] === cell) n++;
        r(x + i - 26, y + j - 40, n, 1, cell ? colors[cell] : ink);
        i += n;
      }
    if (party > 0 && custom && !preview)
      for (const s of [-1, 1]) star(x + 19 * s, y - 27 + wave, "#ffdf69");
  };
}
