/**
 * Limb rigs for the evolution silhouettes (coordinates in each SVG's viewBox units).
 * Every silhouette is a single path, so each limb is the same path clipped to `clip`
 * and rotated around `pivot`. `cut` is removed from the static body copy (where the limb
 * is clearly apart from the body); near the joints both copies overlap, so no gaps show.
 * Clip polygons that touch the viewBox edge are pushed outwards when rendered, so a swinging limb never gets cut.
 * `phase` 0 / 0.5 puts limbs in opposite swing; `amp` is the swing in degrees.
 */
export type Pt = [number, number];
export type Limb = { clip: Pt[][]; cut: Pt[][]; pivot: Pt; amp: number; phase: 0 | 0.5 };

const box = (x1: number, y1: number, x2: number, y2: number): Pt[] => [
   [x1, y1],
   [x2, y1],
   [x2, y2],
   [x1, y2],
];

export const rigs: Record<string, Limb[]> = {
   // 1 · ape on all fours: two legs at the back, two arms at the front
   "1-simio": [
      { clip: [[[0, 150], [100, 150], [100, 172], [58, 240], [0, 240]]], cut: [[[0, 198], [80, 198], [58, 240], [0, 240]]], pivot: [95, 150], amp: 7, phase: 0 },
      { clip: [[[100, 150], [137, 150], [137, 240], [58, 240], [100, 172]]], cut: [[[80, 198], [137, 198], [137, 240], [58, 240]]], pivot: [95, 150], amp: 7, phase: 0.5 },
      { clip: [[[150, 125], [192, 125], [198, 240], [140, 240]]], cut: [[[150, 165], [193, 165], [198, 240], [140, 240]]], pivot: [185, 115], amp: 7, phase: 0.5 },
      { clip: [[[192, 115], [278, 115], [278, 240], [198, 240]]], cut: [[[205, 150], [278, 150], [278, 240], [200, 240]]], pivot: [195, 110], amp: 7, phase: 0 },
   ],
   // 2 · hominid: two legs, long front arm
   "2-homininido": [
      { clip: [box(0, 210, 100, 320)], cut: [box(0, 252, 100, 320)], pivot: [95, 215], amp: 8, phase: 0 },
      { clip: [box(100, 210, 152, 320)], cut: [box(100, 252, 152, 320)], pivot: [95, 215], amp: 8, phase: 0.5 },
      { clip: [[[150, 95], [212, 95], [212, 290], [158, 290], [150, 200]]], cut: [[[165, 205], [212, 205], [212, 290], [160, 290]]], pivot: [162, 105], amp: 7, phase: 0 },
   ],
   // 3 · caveman with club on the shoulder
   "3-cavernicola-garrote": [
      { clip: [[[30, 240], [112, 240], [112, 400], [0, 400], [0, 300]]], cut: [box(0, 285, 112, 400)], pivot: [110, 250], amp: 8, phase: 0 },
      { clip: [box(112, 240, 227, 400)], cut: [box(112, 285, 227, 400)], pivot: [110, 250], amp: 8, phase: 0.5 },
      { clip: [[[0, 125], [60, 115], [62, 165], [50, 182], [48, 226], [0, 226]]], cut: [box(0, 178, 45, 227)], pivot: [56, 128], amp: 9, phase: 0.5 },
      { clip: [[[125, 98], [227, 98], [227, 188], [150, 188], [122, 176]]], cut: [box(140, 100, 227, 188)], pivot: [127, 150], amp: 3, phase: 0 },
   ],
   // 4 · caveman with axe
   "4-cavernicola-hacha": [
      { clip: [[[30, 240], [95, 240], [95, 410], [0, 410], [0, 300]]], cut: [box(0, 280, 95, 410)], pivot: [95, 240], amp: 8, phase: 0 },
      { clip: [box(95, 240, 212, 410)], cut: [box(95, 280, 212, 410)], pivot: [95, 240], amp: 8, phase: 0.5 },
      { clip: [[[0, 140], [62, 115], [66, 160], [52, 182], [50, 236], [0, 236]]], cut: [box(0, 178, 50, 236)], pivot: [60, 125], amp: 9, phase: 0.5 },
      { clip: [[[132, 60], [212, 60], [212, 205], [135, 202], [130, 150]]], cut: [[[140, 60], [212, 60], [212, 206], [145, 206], [145, 150]]], pivot: [122, 150], amp: 4, phase: 0 },
   ],
   // 5 · caveman with spear (the spear crosses behind the body, so both ends move together)
   "5-cavernicola-lanza": [
      { clip: [[[90, 262], [128, 262], [128, 410], [40, 410], [60, 300]]], cut: [[[90, 300], [128, 300], [128, 410], [40, 410], [60, 300]]], pivot: [125, 265], amp: 8, phase: 0 },
      { clip: [box(128, 262, 220, 410)], cut: [box(128, 300, 220, 410)], pivot: [125, 265], amp: 8, phase: 0.5 },
      {
         clip: [
            [[150, 90], [281, 25], [281, 120], [215, 212], [165, 215], [150, 170]],
            [[0, 195], [105, 195], [105, 212], [60, 275], [0, 275]],
         ],
         cut: [
            [[185, 90], [281, 25], [281, 120], [215, 212], [185, 212]],
            box(0, 200, 65, 276),
         ],
         pivot: [140, 120],
         amp: 3,
         phase: 0,
      },
   ],
   // 6 · walking man
   "6-hombre-andando": [
      { clip: [[[0, 232], [80, 232], [80, 292], [76, 410], [0, 410]]], cut: [[[0, 285], [80, 285], [76, 410], [0, 410]]], pivot: [82, 240], amp: 9, phase: 0 },
      { clip: [[[80, 232], [114, 232], [121, 262], [179, 262], [179, 410], [76, 410], [80, 292]]], cut: [[[80, 285], [179, 285], [179, 410], [76, 410]]], pivot: [82, 240], amp: 9, phase: 0.5 },
      {
         clip: [[[100, 100], [120, 100], [124, 175], [152, 222], [150, 264], [116, 262], [104, 215], [100, 150]]],
         cut: [box(105, 200, 152, 262)],
         pivot: [104, 112],
         amp: 9,
         phase: 0,
      },
   ],
};
