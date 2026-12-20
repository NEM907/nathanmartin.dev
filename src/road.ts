// The landscape stays fixed as the journey is scrubbed in either direction.
let roadBackdrop: HTMLCanvasElement | undefined
function paintRoad(
  ctx: CanvasRenderingContext2D,
  progress: number,
  attacked: boolean,
  elapsed: number,
): void {
  const dark = '#19152f',
    lilac = '#73519a',
    sunset = '#ff9866',
    light = '#fff3b6'
  const round = Math.round
  let brush = ctx
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    brush.fillStyle = color
    brush.fillRect(round(x), round(y), round(w), round(h))
  }
  const disk = (x: number, y: number, r: number, color: string) => {
    for (let i = -r; i <= r; i++) {
      const a = round(Math.sqrt(r * r - i * i))
      box(x - a, y + i, 2 * a + 1, 1, color)
    }
  }
  if (!roadBackdrop) {
    roadBackdrop = document.createElement('canvas')
    roadBackdrop.width = 432
    roadBackdrop.height = 116
    brush = roadBackdrop.getContext('2d')!
    let seed = 2517
    const pick = (n: number) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n)
    const sky = [
      '#593e95',
      '#704ba4',
      '#8850ad',
      '#a557ae',
      '#be60ac',
      '#da6d9e',
      '#ed7c93',
      '#fd8f81',
      '#ffa973',
      '#ffc17e',
      '#ffcf85',
    ]
    sky.forEach((color, i) => box(0, i * 5, 432, 5, color))
    for (let i = 0; i < 56; i++) box(pick(432), pick(21), 1, 1, i % 4 ? '#df98c8' : light)
    for (const [x, y] of [
      [82, 15],
      [190, 9],
      [329, 13],
      [368, 6],
    ]) {
      box(x - 1, y, 3, 1, '#fcaac3')
      box(x, y - 2, 1, 5, '#fcaac3')
      box(x, y, 1, 1, light)
    }
    disk(242, 38, 19, '#ffa16f')
    disk(242, 38, 16, '#ffd279')
    disk(242, 38, 14, light)
    for (const [x, y, w] of [
      [12, 20, 69],
      [67, 30, 79],
      [144, 25, 46],
      [204, 39, 32],
      [248, 34, 35],
      [284, 22, 63],
      [328, 19, 42],
      [365, 28, 91],
    ]) {
      for (let i = 0; i < 8; i++)
        box(x + pick(w - 18), y - pick(5), 15 + pick(10), 3, sky[Math.floor(y / 5) + 1])
      box(x, y, w, 2, '#ffac91')
      box(x + 7, y + 3, w / 2, 1, '#ffcd9b')
    }
    for (const [x, y] of [
      [188, 30],
      [196, 27],
      [206, 29],
      [275, 20],
      [283, 16],
    ]) {
      box(x - 2, y, 2, 1, '#6f4081')
      box(x + 1, y, 2, 1, '#6f4081')
      box(x, y + 1, 1, 1, '#6f4081')
    }
    // A gap in the foothills opens onto the sunlit water.
    function ridge(points: number[][], base: string, lit: string) {
      for (let j = 1; j < points.length; j++) {
        const [a, b] = points[j - 1],
          [c, d] = points[j]
        for (let x = a; x < c; x++) {
          const y = round(b + ((d - b) * (x - a)) / (c - a)) + pick(2)
          box(x, y, 1, 67 - y, base)
          if (x < 242 === d > b) box(x, y, 1, pick(3) + 2 + 3 * Math.sin((x - a) * 0.21) ** 2, lit)
        }
      }
    }
    ridge(
      [
        [0, 15],
        [70, 39],
        [115, 17],
        [122, 23],
        [128, 21],
        [169, 45],
        [184, 38],
        [224, 50],
        [257, 50],
        [290, 36],
        [298, 39],
        [341, 14],
        [375, 27],
        [432, 13],
      ],
      '#ac5798',
      '#fb9887',
    )
    ridge(
      [
        [0, 24],
        [57, 45],
        [78, 32],
        [85, 36],
        [103, 29],
        [146, 49],
        [160, 46],
        [217, 57],
        [263, 57],
        [312, 36],
        [318, 37],
        [349, 26],
        [404, 47],
        [432, 38],
      ],
      '#794595',
      '#bd609e',
    )
    box(0, 56, 432, 22, '#b067a2')
    box(0, 56, 432, 2, '#ff958e')
    for (let i = 0; i < 150; i++) {
      const y = 56 + pick(22),
        x = 120 + pick(220)
      box(x, y, pick(12) + 2, 1, Math.abs(x - 240) < 13 ? light : pick(2) ? '#f48a9c' : '#8f599e')
    }
    for (let y = 56; y < 76; y += 2)
      box(231 + pick(8), y, 7 + pick(13), 1, y < 64 ? light : '#ffca81')
    function pine(x: number, y: number, h: number, color: string, rim: string) {
      box(x - 1, y - h + 2, h < 22 ? 2 : 3, h - 2, color)
      for (let i = 0; i < h * 0.83; i++) {
        const w = Math.floor(i * 0.13 + (i % (h / 4)) * 0.45 + pick(2))
        box(x - w, y - h + i, 2 * w + 1, 1, color)
        if (i % 3 && w > 1) box(x + (x < 234 ? w - 1 : -w), y - h + i, 2, 1, rim)
      }
    }
    for (let x = -4; x < 440; x += 3 + pick(5)) {
      const bank = Math.abs(x - 233)
      if (bank < 32) continue
      const y = Math.max(49, 75 - bank * 0.16)
      box(x, y, 11, 86 - y, '#503581')
      pine(x, y + 1, 4 + pick(6) + Math.min(bank / 28, 6), '#503581', '#805195')
    }
    for (const [x, h] of [
      [-4, 78],
      [52, 46],
      [75, 39],
      [96, 59],
      [110, 37],
      [121, 45],
      [139, 32],
      [157, 47],
      [176, 31],
      [184, 22],
      [277, 23],
      [291, 41],
      [301, 27],
      [318, 61],
      [338, 46],
      [354, 55],
      [380, 29],
      [407, 64],
      [431, 77],
    ]) {
      pine(x, 80, h, '#30245a', '#5b3a7b')
    }
    for (const [x, h] of [
      [3, 61],
      [72, 52],
      [86, 37],
      [139, 54],
      [162, 40],
      [171, 24],
      [198, 24],
      [208, 15],
      [275, 32],
      [283, 49],
      [310, 34],
      [350, 51],
      [390, 53],
      [425, 64],
    ]) {
      pine(x, 82, h, '#211a41', '#4a2d68')
    }
    box(0, 76, 432, 10, '#342057')
    for (let i = 0; i < 210; i++)
      disk(pick(432), 76 + pick(4), 1 + pick(4), pick(2) ? '#362357' : '#4c2c65')
    function windowPane(x: number, y: number) {
      box(x - 1, y - 1, 7, 9, dark)
      box(x, y, 5, 6, '#ff8658')
      box(x, y, 5, 3, light)
      box(x + 2, y, 1, 6, '#a64d51')
      box(x, y + 3, 5, 1, '#a64d51')
    }
    function house(x: number, y: number, w: number) {
      const h = round(w * 0.62)
      box(x - w, y - h, w * 2, h, dark)
      box(x - w + 2, y - h, w - 3, h - 3, '#72405c')
      box(x + 2, y - h, w - 4, h - 3, '#543158')
      box(x + 3, y - h - 11, 5, 10, dark)
      for (let i = 0; i < w + 4; i++) {
        const t = y - h - w + i
        box(x - i, t, 2 * i + 1, 1, dark)
        if (i > 3) box(x - i + 3, t, 2 * i - 5, 1, '#94445c')
        if (i > 3) box(x - i + 2, t, 2, 1, sunset)
        if (i > 7) box(x - i + 5 + pick(i), t, pick(i - 5) + 1, 1, '#b85660')
      }
      windowPane(x - 3, y - h - 6)
      if (w > 13) {
        windowPane(x - w + 4, y - 9)
        windowPane(x + 5, y - 9)
      }
    }
    house(356, 79, 16)
    house(407, 80, 15)
    house(382, 82, 21)
    // Bell Foundry, with tall masonry chimneys behind the furnace.
    for (const [x, y] of [
      [19, 27],
      [35, 40],
    ]) {
      box(x, y, 10, 67 - y, dark)
      box(x + 4, y + 3, 5, 58 - y, '#6a3557')
      for (let i = y + 6; i < 61; i += 5) box(x + 5, i, 4, 1, '#a35059')
      box(x - 2, y - 1, 14, 4, dark)
      box(x - 1, y - 2, 12, 1, sunset)
    }
    house(51, 82, 14)
    box(3, 60, 41, 22, dark)
    box(7, 54, 33, 9, dark)
    box(10, 51, 27, 7, dark)
    box(9, 54, 30, 2, '#9b4959')
    box(12, 51, 24, 1, sunset)
    box(5, 60, 37, 2, '#90415b')
    box(5, 62, 37, 2, '#56305a')
    disk(23, 73, 9, '#a4404a')
    box(14, 73, 19, 8, '#a4404a')
    disk(23, 73, 7, sunset)
    box(16, 73, 15, 8, sunset)
    box(18, 71, 11, 10, light)
    for (let i = 18; i < 30; i += 4) box(i, 67, 2, 14, '#722e49')
    for (const x of [75, 102, 305, 331]) {
      box(x, 77, 23, 2, dark)
      for (let i = x; i <= x + 23; i += 10) {
        box(i, 74, 3, 9, dark)
        box(i, 74, 3, 1, '#cf6c74')
      }
    }
    for (const x of [65, 347]) {
      box(x, 57, 3, 28, dark)
      box(x - 6, 57, 15, 2, dark)
      box(x - 5, 59, 1, 5, dark)
      box(x - 8, 62, 7, 9, dark)
      box(x - 7, 64, 5, 6, sunset)
      box(x - 6, 64, 3, 5, light)
    }
    box(0, 83, 432, 33, '#231a3f')
    box(0, 86, 432, 15, '#994f6a')
    box(0, 87, 432, 9, '#d57976')
    box(0, 89, 432, 4, '#eb946e')
    for (let i = 0; i < 300; i++) {
      const y = 83 + pick(20)
      box(
        pick(432),
        y,
        1 + pick(10),
        1,
        y < 87 || y > 98 ? '#64345c' : pick(2) ? '#b75d6a' : '#ffc07f',
      )
    }
    for (let x = 0; x < 432; x += 3) {
      const h = pick(6)
      box(x, 105 - h, 3, 8, '#432660')
      box(x, 105 - h, 2, 1, '#884870')
      if (!pick(3)) box(x, 102 - h, 2, 2, pick(2) ? '#ec797d' : '#9566ba')
    }
    for (let i = 0; i < 140; i++) disk(pick(432), 111 + pick(6), 2 + pick(7), dark)
    for (let i = 0; i < 80; i++) box(pick(432), 109 + pick(6), 2 + pick(3), 1, '#352044')
    brush = ctx
  }
  ctx.drawImage(roadBackdrop, 0, 0)
  for (const [x, y] of [
    [24, 24],
    [40, 36],
  ]) {
    for (let i = 0; i < 5; i++) {
      const d = (elapsed * 5 + i * 6) % 30
      ctx.globalAlpha = 0.7 - d * 0.022
      disk(x + d * 0.55 + Math.sin(d * 0.5) * 2, y - d, 2 + Math.floor(d / 6), '#362347')
    }
  }
  ctx.globalAlpha = 1
  const palette: Record<string, string> = {
    k: dark,
    r: '#963f47',
    s: '#c36a53',
    o: sunset,
    y: light,
    b: '#58537e',
    c: '#aab3d6',
    w: '#fff4db',
    p: lilac,
    f: '#ff3c47',
  }
  function sprite(x: number, y: number, rows: string[]) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++)
        if (row[i] !== '.') box(x + i, y + j, 1, 1, palette[row[i]])
    })
  }
  const cart = round(38 + 356 * progress),
    base = 94
  const cycle = progress * Math.PI * 52,
    step = round(Math.cos(cycle) * 2)
  const bob = round(Math.sin(cycle * 2) * 0.6)
  box(cart - 18, base - 1, 50, 2, '#6b3854')
  // Pony harness, four legs and a short looping trot.
  const px = cart + 12
  for (const [x, shift] of [
    [3, -step],
    [5, step],
    [13, step],
    [15, -step],
  ]) {
    box(px + x, base - 9, 3, 5, dark)
    box(px + x + shift / 2, base - 6, 2, 4, dark)
    box(px + x + shift, base - 4, 2, 4, dark)
    box(px + x + shift, base - 2, 3, 2, dark)
    box(px + x + 1, base - 8, 1, 3, '#c36a53')
  }
  sprite(px - 2, base - 22 + bob, [
    '.................k..k',
    '................kokkok',
    '...............kkoossskk',
    '..............kkossssksk',
    '..............kkossssssok',
    '.............kkoosssrksyyk',
    '............kkossssrk.kkk',
    '....kkkkkkkkkoosssrk',
    '..kkooooyyyykoossrrk',
    '.kkossskyyyyksssrrok',
    '.kksssskrrrrkssrrrok',
    'kkkossskyrrykssrrok',
    'kk.kosskkkkkkssrrk',
    'k..krssrrrrrrrrrrk',
    '...krrrrkkkkkrrrk',
    '....kkkk.....kkk',
  ])
  box(cart + 8, base - 10, 19, 2, dark)
  box(cart + 8, base - 10, 19, 1, sunset)
  const bed = base - 9 + bob
  const ore = (x: number, y: number) =>
    sprite(x, y, ['..kkk..', '.kwwwk.', 'kwcccbk', 'kccbbbk', 'kbbpppk', '.kkkkk.'])
  for (let i = 0; i < (attacked ? 2 : 4); i++)
    ore(cart + (i % 2) * 8 - 8, bed - 5 - Math.floor(i / 2) * 5)
  box(cart - 12, bed, 23, 6, dark)
  box(cart - 11, bed + 1, 21, 3, '#ba5949')
  box(cart - 11, bed + 1, 21, 1, '#ffb05e')
  for (const dx of [-10, 7]) box(cart + dx, bed, 2, 5, '#643749')
  for (const x of [cart - 7, cart + 6]) {
    disk(x, base - 4, 4, dark)
    disk(x, base - 4, 3, '#995552')
    disk(x, base - 4, 2, dark)
    for (let i = 0; i < 4; i++) {
      const a = progress * 89 + (i * Math.PI) / 2
      box(x + Math.cos(a) * 2, base - 4 + Math.sin(a) * 2, 1, 1, sunset)
    }
    box(x, base - 4, 1, 1, light)
  }
  if (attacked && elapsed >= 4 && elapsed < 6) {
    const t = elapsed - 4
    const leap = Math.min(1, t * 5, (2 - t) * 2)
    const x = cart - 66 + round(25 * leap),
      y = base - 31 + round(15 * leap) - round(Math.sin(t * 9) * 2)
    sprite(x, y, [
      '...................k...k',
      '..................kbk.kk',
      '.................kcbkkkkk',
      'k..............kkccbbbbbk',
      'kkk....kkkkkkkkccbbkkffbkk',
      'kcbkkkkccbbbbbcccbbbkbbbwkkk',
      '.kcbbbbbbbbbbbbbbbbwbbwwwwkk',
      '..kkkkbbkkkkbbbbbbwwwwkkkkk',
      '.....kbbkkkkkkbbbwwwkk',
      '.....kbbkk...kkbbwwk',
      '....kkbkk.....kkbbk',
      '...kkbkk.......kkbk',
      '...kbkk.........kbkk',
      '..kkbk..........kkbkk',
      '..kkkk..........kkkkk',
    ])
    if (t < 0.85) {
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4,
          r = 4 + 21 * t
        box(
          cart - 7 + Math.sin(a) * r,
          bed - 6 + Math.cos(a) * r + 7 * t * t,
          2,
          2,
          i % 3 ? '#ff3149' : light,
        )
      }
      if (t < 0.5)
        for (let i = 0; i < 2; i++)
          ore(cart - 5 + (i ? 1 : -1) * t * 42, bed - 10 - 14 * Math.sin(6 * t) + t * 18)
    }
  }
}
