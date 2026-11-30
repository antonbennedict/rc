export interface MoveInfo {
  move: string;
  name: string;
  description: string;
  hand?: string;
}

export interface MoveGroup {
  id: string;
  title: string;
  intro: string;
  moves: MoveInfo[];
}

export const MOVE_GROUPS: MoveGroup[] = [
  {
    id: "faces",
    title: "Face turns",
    intro:
      "Each letter turns one outer face 90° clockwise, as if you were looking straight at that face. Hold the cube with one face pointing at you (F) and one on top (U).",
    moves: [
      { move: "R", name: "Right", description: "Right face clockwise: the front of the right layer moves up and away from you.", hand: "Right wrist flick." },
      { move: "L", name: "Left", description: "Left face clockwise: the front of the left layer moves down toward you.", hand: "Left wrist." },
      { move: "U", name: "Up", description: "Top face clockwise from above: the front stickers move to the left.", hand: "Right index finger pushes the front-right." },
      { move: "D", name: "Down", description: "Bottom face clockwise from below: the front stickers move to the right.", hand: "Left ring finger pulls toward you." },
      { move: "F", name: "Front", description: "Front face clockwise: the top of the front layer moves to the right.", hand: "Right index finger, or right thumb with a regrip." },
      { move: "B", name: "Back", description: "Back face clockwise as seen from behind: the top of the back layer moves to the left.", hand: "Right ring finger on the back, or a regrip." },
    ],
  },
  {
    id: "modifiers",
    title: "Prime and double",
    intro: "A prime (') reverses the direction. A 2 turns the face twice (180°); direction does not matter.",
    moves: [
      { move: "R'", name: "R prime", description: "Right face counter-clockwise: the front of the right layer comes down toward you.", hand: "Right wrist, the reverse of R." },
      { move: "U'", name: "U prime", description: "Top face counter-clockwise: the front stickers move to the right.", hand: "Left index finger pushes the front-left." },
      { move: "R2", name: "R double", description: "Right face twice. Same result clockwise or counter-clockwise.", hand: "Right wrist, two quick flicks or one big one." },
      { move: "U2", name: "U double", description: "Top face twice.", hand: "Right index then middle finger (a 'double flick')." },
    ],
  },
  {
    id: "wide",
    title: "Wide moves",
    intro:
      "A lowercase letter (or the w suffix) turns the outer face together with the middle layer behind it. r and Rw mean the same thing.",
    moves: [
      { move: "r", name: "r (Rw)", description: "Right two layers clockwise, like R but deeper.", hand: "Right wrist, as for R." },
      { move: "l", name: "l (Lw)", description: "Left two layers clockwise.", hand: "Left wrist." },
      { move: "u", name: "u (Uw)", description: "Top two layers clockwise.", hand: "Right index finger with a firm grip." },
      { move: "f", name: "f (Fw)", description: "Front two layers clockwise. Common in OLL triggers like f R U R' U' f'.", hand: "Right thumb or index finger." },
    ],
  },
  {
    id: "slices",
    title: "Slice moves",
    intro: "Slice moves turn only a middle layer. Each follows the direction of the face it is named after.",
    moves: [
      { move: "M", name: "Middle", description: "Layer between L and R, turning the same way as L: the front goes down.", hand: "Ring finger flicking the middle layer at the back." },
      { move: "E", name: "Equator", description: "Layer between U and D, turning the same way as D: the front goes right.", hand: "Rare in CFOP; index fingers, or done as U D' plus a rotation." },
      { move: "S", name: "Standing", description: "Layer between F and B, turning the same way as F: the top goes right.", hand: "Rare; thumbs, or done as f F'." },
    ],
  },
  {
    id: "rotations",
    title: "Rotations",
    intro: "Rotations turn the whole cube in your hands. No layer moves relative to the others.",
    moves: [
      { move: "x", name: "x", description: "Whole cube rotates like R: the front comes to the top.", hand: "Both hands, tilt the cube back." },
      { move: "y", name: "y", description: "Whole cube rotates like U: the right side comes to the front.", hand: "Both hands, turn the cube to the left." },
      { move: "z", name: "z", description: "Whole cube rotates like F: the top goes to the right.", hand: "Both hands, roll the cube clockwise." },
    ],
  },
];

export interface FingerTrick {
  move: string;
  title: string;
  text: string;
}

export const FINGER_TRICKS: FingerTrick[] = [
  { move: "R", title: "R and R' with the wrist", text: "Keep your thumb on the front, fingers on the back, and rotate your right wrist. Do not let your grip slip: you should end in the same grip, ready for the next move." },
  { move: "U", title: "U with the right index finger", text: "Push the front-right corner of the top layer to the left with your right index finger. Your other fingers stay still, so you can flick again for U2." },
  { move: "U'", title: "U' with the left index finger", text: "Mirror of U: the left index finger pushes the front-left of the top layer to the right." },
  { move: "F", title: "F with the right index or thumb", text: "Rest your right index finger on the top-right of the front layer and push it down to turn F clockwise. Some people use the right thumb after a small regrip instead. Practice it inside F R U R' U' F'." },
  { move: "D", title: "D with the left ring finger", text: "Your left ring finger pulls the front of the bottom layer toward the right. D' is the mirror with the right ring finger." },
  { move: "M'", title: "M' with the ring finger", text: "In M2 U M2 (H-perm) or M' U M' (Z-perm), flick the back of the middle layer with your right ring finger while your left hand holds the cube steady." },
  { move: "R U R' U'", title: "The sexy move", text: "R U R' U' is the most common trigger in CFOP. Drill it until it is one smooth motion: wrist, index flick, wrist, left index flick." },
];
