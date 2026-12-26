'use strict';

// Classic origami models with editorial 2D step diagrams and mathematically constructed
// crease patterns (CP). Coordinate spaces:
// - Step diagrams: 200 x 200 normalized SVG viewBox.
// - Crease patterns: [0..cp.w] x [0..cp.h] matching the true sheet ratio (1:1 or 1:sqrt(2)).
// Standard Yoshizawa-Randlett notation:
//   V = Valley fold (dashed indigo)
//   M = Mountain fold (dash-dot vermilion)
//   C = Reference / existing crease (fine slate hairline)

const PAPER_PALETTES = [
  { id: 'indigo', front: '#4f7391', frontLight: '#688ba7', frontDark: '#3d5b74', back: '#fbf8f1', backShadow: '#e8e2d5', active: 'rgba(42,92,138,0.16)', en: 'Indigo', 'zh-TW': '藍染' },
  { id: 'vermilion', front: '#c25e4e', frontLight: '#d37666', frontDark: '#9d483a', back: '#fbf8f1', backShadow: '#e9dfd5', active: 'rgba(184,68,53,0.16)', en: 'Vermilion', 'zh-TW': '朱紅' },
  { id: 'matcha', front: '#5f7f67', frontLight: '#77967e', frontDark: '#48634f', back: '#faf8f1', backShadow: '#e2e5da', active: 'rgba(65,112,78,0.16)', en: 'Matcha', 'zh-TW': '抹茶' },
  { id: 'kraft', front: '#b48f67', frontLight: '#c5a47f', frontDark: '#90704d', back: '#f8f2e6', backShadow: '#e4d8c3', active: 'rgba(155,112,68,0.18)', en: 'Kraft', 'zh-TW': '牛皮' },
  { id: 'slate', front: '#61717a', frontLight: '#7a8a93', frontDark: '#49575f', back: '#fbfaf6', backShadow: '#e2e5e6', active: 'rgba(72,92,104,0.16)', en: 'Slate', 'zh-TW': '灰青' }
];

// Exact geometry constants for the traditional Paper Crane (Tsuru) CP on 100x100 square.
// tan(22.5°) = sqrt(2) - 1 = 0.41421356 -> 50 * tan(22.5°) = 20.71
const K = 20.71;
const K2 = 100 - K; // 79.29
// Exact slimming fold intersections along petal hinges x+y = 70.71 and x+y = 129.29
const P_SUM = 70.71;
const T3375 = 0.6681786; // tan(33.75°)
const SX = Number((P_SUM / (1 + T3375)).toFixed(2)); // 42.39
const SY = Number((P_SUM - SX).toFixed(2)); // 28.32
const BX = Number((100 - SX).toFixed(2)); // 57.61
const BY = Number((100 - SY).toFixed(2)); // 71.68

const ORIGAMI_MODELS = [
  // =========================================================================
  // 1. PAPER CRANE (DEFAULT) — 12 Steps, Classic Masterpiece (3 dots)
  // =========================================================================
  {
    id: 'crane',
    category: 'animals',
    difficulty: 3,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Paper Crane', 'zh-TW': '紙鶴', 'zh-CN': '纸鹤', ja: '折り鶴', ko: '종이학',
      es: 'Grulla', pt: 'Grou', fr: 'Grue', de: 'Kranich', it: 'Gru',
      ru: 'Журавлик', tr: 'Turna', ar: 'طائر الكركي', hi: 'सारस', bn: 'সারস',
      id: 'Bangau', vi: 'Hạc giấy', th: 'นกกระเรียน'
    },
    timeMin: 8,
    icon: [
      { pts: [[50,58],[22,16],[44,44]], shade: 'mid' },
      { pts: [[48,68],[16,28],[36,54]], shade: 'dark' },
      { pts: [[32,54],[66,54],[49,73]], shade: 'front' },
      { pts: [[57,66],[66,54],[79,25]], shade: 'mid' },
      { pts: [[79,25],[72,30],[88,33]], shade: 'front' },
      { pts: [[32,54],[64,54],[27,20]], shade: 'front' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        // Step 1: First diagonal
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'V', step: 1, note: { en: 'Main diagonal crease', 'zh-TW': '主對角線谷線' } },
        // Step 2: Second diagonal
        { x1: 100, y1: 0, x2: 0, y2: 100, type: 'V', step: 2, note: { en: 'Cross diagonal crease', 'zh-TW': '交叉對角線谷線' } },
        // Step 3: Book & cupboard creases (reverse side = mountain)
        { x1: 50, y1: 0, x2: 50, y2: 100, type: 'M', step: 3, note: { en: 'Vertical center mountain crease', 'zh-TW': '垂直中線山線' } },
        { x1: 0, y1: 50, x2: 100, y2: 50, type: 'M', step: 3, note: { en: 'Horizontal center mountain crease', 'zh-TW': '水平中線山線' } },
        // Step 5: Corner-to-center kite bisectors (front side of square base)
        { x1: 0, y1: 0, x2: 50, y2: K, type: 'V', step: 5, note: { en: 'Kite crease (22.5°)', 'zh-TW': '鳶形角平分摺痕 (22.5°)' } },
        { x1: 0, y1: 0, x2: K, y2: 50, type: 'V', step: 5, note: { en: 'Kite crease (22.5°)', 'zh-TW': '鳶形角平分摺痕 (22.5°)' } },
        { x1: 100, y1: 100, x2: 50, y2: K2, type: 'V', step: 5, note: { en: 'Opposite kite crease', 'zh-TW': '對角鳶形摺痕' } },
        { x1: 100, y1: 100, x2: K2, y2: 50, type: 'V', step: 5, note: { en: 'Opposite kite crease', 'zh-TW': '對角鳶形摺痕' } },
        // Step 6: Mirror kite creases on back side
        { x1: 100, y1: 0, x2: 50, y2: K, type: 'V', step: 6, note: { en: 'Back-side kite crease', 'zh-TW': '背面鳶形摺痕' } },
        { x1: 100, y1: 0, x2: K2, y2: 50, type: 'V', step: 6, note: { en: 'Back-side kite crease', 'zh-TW': '背面鳶形摺痕' } },
        { x1: 0, y1: 100, x2: 50, y2: K2, type: 'V', step: 6, note: { en: 'Back-side kite crease', 'zh-TW': '背面鳶形摺痕' } },
        { x1: 0, y1: 100, x2: K, y2: 50, type: 'V', step: 6, note: { en: 'Back-side kite crease', 'zh-TW': '背面鳶形摺痕' } },
        // Step 7: Central Bird-Base petal diamond
        { x1: 50, y1: K, x2: K, y2: 50, type: 'M', step: 7, note: { en: 'Petal fold hinge', 'zh-TW': '花瓣摺翻折樞紐線' } },
        { x1: K, y1: 50, x2: 50, y2: K2, type: 'M', step: 7, note: { en: 'Petal fold hinge', 'zh-TW': '花瓣摺翻折樞紐線' } },
        { x1: 50, y1: K2, x2: K2, y2: 50, type: 'M', step: 7, note: { en: 'Petal fold hinge', 'zh-TW': '花瓣摺翻折樞紐線' } },
        { x1: K2, y1: 50, x2: 50, y2: K, type: 'M', step: 7, note: { en: 'Petal fold hinge', 'zh-TW': '花瓣摺翻折樞紐線' } },
        // Step 8: Narrowing neck & tail (two opposing corners: TL = neck, BR = tail)
        { x1: 0, y1: 0, x2: SX, y2: SY, type: 'V', step: 8, note: { en: 'Neck slimming crease', 'zh-TW': '頸部收窄谷線' } },
        { x1: 0, y1: 0, x2: SY, y2: SX, type: 'V', step: 8, note: { en: 'Neck slimming crease', 'zh-TW': '頸部收窄谷線' } },
        { x1: 100, y1: 100, x2: BX, y2: BY, type: 'V', step: 8, note: { en: 'Tail slimming crease', 'zh-TW': '尾部收窄谷線' } },
        { x1: 100, y1: 100, x2: BY, y2: BX, type: 'V', step: 8, note: { en: 'Tail slimming crease', 'zh-TW': '尾部收窄谷線' } },
        // Step 9: Back-layer slimming creases for neck & tail
        { x1: 0, y1: 0, x2: 50, y2: 9.95, type: 'C', step: 9, note: { en: 'Inner neck fold line', 'zh-TW': '內層頸部參考線' } },
        { x1: 0, y1: 0, x2: 9.95, y2: 50, type: 'C', step: 9, note: { en: 'Inner neck fold line', 'zh-TW': '內層頸部參考線' } },
        { x1: 100, y1: 100, x2: 50, y2: 90.05, type: 'C', step: 9, note: { en: 'Inner tail fold line', 'zh-TW': '內層尾部參考線' } },
        { x1: 100, y1: 100, x2: 90.05, y2: 50, type: 'C', step: 9, note: { en: 'Inner tail fold line', 'zh-TW': '內層尾部參考線' } },
        // Step 10: Inside-reverse fold hinges for neck and tail
        { x1: 24, y1: 42, x2: 42, y2: 24, type: 'V', step: 10, note: { en: 'Neck reverse-fold hinge', 'zh-TW': '頸部內翻摺轉折線' } },
        { x1: 58, y1: 76, x2: 76, y2: 58, type: 'V', step: 10, note: { en: 'Tail reverse-fold hinge', 'zh-TW': '尾部內翻摺轉折線' } },
        // Step 11: Head / beak inside-reverse fold
        { x1: 10, y1: 22, x2: 22, y2: 10, type: 'M', step: 11, note: { en: 'Head beak reverse fold', 'zh-TW': '鶴頭與喙內翻摺' } },
        // Step 12: Wing fold hinges across opposing corners
        { x1: 50, y1: K, x2: 100, y2: 50, type: 'C', step: 12, note: { en: 'Front wing hinge', 'zh-TW': '前側翅膀展開線' } },
        { x1: 50, y1: K2, x2: 0, y2: 50, type: 'C', step: 12, note: { en: 'Back wing hinge', 'zh-TW': '後側翅膀展開線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Start with diagonals', 'zh-TW': '先摺出對角線' },
        desc: { en: 'Place the square color-side down. Fold top-left corner to bottom-right corner, crease sharply, then unfold.', 'zh-TW': '色面朝下放好正方形紙。將左上角對齊右下角對摺，壓實摺痕後展開。' },
        tip: { en: 'Aligning corner tips first keeps the final crane crisp and balanced.', 'zh-TW': '先把兩角尖端精準對齊，成品會更端正對稱。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' }],
          lines: [{ x1: 34, y1: 34, x2: 166, y2: 166, type: 'V' }],
          arrows: [{ d: 'M140,56 C126,112 108,130 56,142', kind: 'unfold' }],
          dots: [[34,34],[166,166]]
        }
      },
      {
        title: { en: 'Fold the other diagonal', 'zh-TW': '再摺另一條對角線' },
        desc: { en: 'Fold top-right corner to bottom-left corner, crease firmly, and unfold to make an X crease.', 'zh-TW': '將右上角對齊左下角對摺，壓實後展開，紙面會呈現清晰的 X 摺痕。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' }],
          lines: [
            { x1: 34, y1: 34, x2: 166, y2: 166, type: 'C' },
            { x1: 166, y1: 34, x2: 34, y2: 166, type: 'V' }
          ],
          arrows: [{ d: 'M60,56 C74,110 92,130 144,142', kind: 'unfold' }],
          dots: [[166,34],[34,166]]
        }
      },
      {
        title: { en: 'Flip and fold in half both ways', 'zh-TW': '翻面，橫豎對摺十字' },
        desc: { en: 'Turn the paper color-side up. Fold left to right, unfold, then top to bottom and unfold.', 'zh-TW': '翻到色面朝上，左右對摺展開，再上下對摺展開，形成十字山線。' },
        tip: { en: 'Reversing the center creases makes collapsing the square base effortless.', 'zh-TW': '讓十字線與 X 線呈相反凹凸方向，下一步收合會自然成型。' },
        badge: 'flip',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'front' }],
          lines: [
            { x1: 34, y1: 34, x2: 166, y2: 166, type: 'C' },
            { x1: 166, y1: 34, x2: 34, y2: 166, type: 'C' },
            { x1: 100, y1: 34, x2: 100, y2: 166, type: 'M' },
            { x1: 34, y1: 100, x2: 166, y2: 100, type: 'M' }
          ],
          arrows: [
            { d: 'M158,100 C134,88 122,88 100,100', kind: 'mountain' },
            { d: 'M100,158 C88,134 88,122 100,100', kind: 'mountain' }
          ]
        }
      },
      {
        title: { en: 'Collapse into a square base', 'zh-TW': '收合為正方形基本型' },
        desc: { en: 'Rotate into a diamond. Push the left and right corners down toward the bottom open corner, flattening into a smaller square.', 'zh-TW': '將紙轉為菱形。沿著既有摺痕把左右兩角往下方開口處收合，壓平為小正方形。' },
        tip: { en: 'Make sure the closed center point sits at the top, and the four open tips point down.', 'zh-TW': '確認閉合的頂點朝上，四層分離的開口角朝下。' },
        svg: {
          paper: [
            { pts: [[100,26],[174,100],[100,174],[26,100]], side: 'front' },
            { pts: [[100,26],[100,100],[26,100]], side: 'mid' },
            { pts: [[100,26],[174,100],[100,100]], side: 'dark' }
          ],
          lines: [
            { x1: 100, y1: 26, x2: 100, y2: 174, type: 'V' },
            { x1: 26, y1: 100, x2: 174, y2: 100, type: 'M' }
          ],
          arrows: [
            { d: 'M32,108 C42,140 68,162 94,168', kind: 'push' },
            { d: 'M168,108 C158,140 132,162 106,168', kind: 'push' }
          ],
          dots: [[100,174]]
        }
      },
      {
        title: { en: 'Fold front edges to center', 'zh-TW': '正面左右邊摺向中線' },
        desc: { en: 'From the open bottom point, fold the top-layer left and right lower edges in to meet the vertical centerline.', 'zh-TW': '從下方開口角開始，將表層的左下與右下兩邊往中央垂直線對摺，形成鳶形。' },
        svg: {
          paper: [
            { pts: [[100,34],[166,100],[100,166],[34,100]], side: 'front' },
            { pts: [[100,166],[34,100],[72,72]], side: 'active' },
            { pts: [[100,166],[166,100],[128,72]], side: 'active' }
          ],
          lines: [
            { x1: 100, y1: 34, x2: 100, y2: 166, type: 'C' },
            { x1: 100, y1: 166, x2: 73, y2: 73, type: 'V' },
            { x1: 100, y1: 166, x2: 127, y2: 73, type: 'V' }
          ],
          arrows: [
            { d: 'M52,118 C64,126 78,128 96,126', kind: 'valley' },
            { d: 'M148,118 C136,126 122,128 104,126', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Repeat on back & crease top', 'zh-TW': '背面重複並壓摺上方小三角' },
        desc: { en: 'Flip over and fold the back two lower edges to the center. Fold the top triangle down across the crease line, press firmly, then unfold all three flaps.', 'zh-TW': '翻面重複左右摺向中線。將上方三角沿水平線下摺壓實，再將正面三片全部展開。' },
        badge: 'flip',
        svg: {
          paper: [
            { pts: [[100,34],[127,73],[100,166],[73,73]], side: 'front' },
            { pts: [[100,34],[127,73],[100,73],[73,73]], side: 'back' },
            { pts: [[34,100],[73,73],[100,166]], side: 'mid' },
            { pts: [[166,100],[127,73],[100,166]], side: 'dark' }
          ],
          lines: [
            { x1: 73, y1: 73, x2: 127, y2: 73, type: 'V' },
            { x1: 100, y1: 34, x2: 100, y2: 166, type: 'C' }
          ],
          arrows: [{ d: 'M116,44 C124,58 124,78 108,92', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Petal fold into a bird base', 'zh-TW': '花瓣摺形成鶴基本型' },
        desc: { en: 'Lift the bottom-most single layer straight upward. Let the left and right edges collapse cleanly along the creases into a tall diamond. Flip and repeat.', 'zh-TW': '掀起表層最下方的尖角往上拉平，順著剛才的摺痕讓兩側自然向內收合，形成修長菱形。翻面重複一次。' },
        tip: { en: 'Take your time pressing the upper diamond edge flat; both sides should now have two split legs pointing down.', 'zh-TW': '這一步是紙鶴最關鍵的結構，拉平時順著山線慢慢收合，兩面完成後下方會有兩隻分開的長角。' },
        badge: 'petal',
        svg: {
          paper: [
            { pts: [[100,20],[136,96],[100,180],[64,96]], side: 'front' },
            { pts: [[100,20],[100,96],[64,96]], side: 'back' },
            { pts: [[100,20],[136,96],[100,96]], side: 'mid' },
            { pts: [[100,104],[100,180],[64,96]], side: 'dark' },
            { pts: [[100,104],[136,96],[100,180]], side: 'front' }
          ],
          lines: [
            { x1: 64, y1: 96, x2: 136, y2: 96, type: 'C' },
            { x1: 100, y1: 20, x2: 100, y2: 180, type: 'C' }
          ],
          arrows: [
            { d: 'M100,162 L100,48', kind: 'push' }
          ],
          dots: [[100,20],[100,180]]
        }
      },
      {
        title: { en: 'Narrow the front legs', 'zh-TW': '收窄正面頸與尾' },
        desc: { en: 'With the split legs pointing down, fold the left and right lower outer edges in to touch the centerline.', 'zh-TW': '將分開的長角朝下放，把表層的左下與右下外緣往中線對摺，讓兩腳變纖細。' },
        svg: {
          paper: [
            { pts: [[100,20],[136,96],[100,180],[64,96]], side: 'front' },
            { pts: [[64,96],[100,180],[82,96]], side: 'active' },
            { pts: [[136,96],[100,180],[118,96]], side: 'active' }
          ],
          lines: [
            { x1: 100, y1: 20, x2: 100, y2: 180, type: 'C' },
            { x1: 100, y1: 180, x2: 81, y2: 96, type: 'V' },
            { x1: 100, y1: 180, x2: 119, y2: 96, type: 'V' }
          ],
          arrows: [
            { d: 'M70,122 C79,128 89,129 97,128', kind: 'valley' },
            { d: 'M130,122 C121,128 111,129 103,128', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Narrow the back side too', 'zh-TW': '翻面收窄另一側' },
        desc: { en: 'Flip the model over and repeat the narrowing folds on the remaining two outer edges.', 'zh-TW': '翻到背面，將另一側兩邊同樣摺向中央垂直線。' },
        badge: 'flip',
        svg: {
          paper: [
            { pts: [[100,20],[126,96],[100,180],[74,96]], side: 'front' },
            { pts: [[100,20],[100,180],[74,96]], side: 'mid' },
            { pts: [[100,96],[120,104],[100,180]], side: 'dark' },
            { pts: [[100,96],[80,104],[100,180]], side: 'back' }
          ],
          lines: [
            { x1: 100, y1: 20, x2: 100, y2: 180, type: 'C' },
            { x1: 100, y1: 180, x2: 83, y2: 96, type: 'V' },
            { x1: 100, y1: 180, x2: 117, y2: 96, type: 'V' }
          ],
          arrows: [
            { d: 'M76,136 C82,140 89,141 96,140', kind: 'valley' },
            { d: 'M124,136 C118,140 111,141 104,140', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Reverse-fold neck & tail upward', 'zh-TW': '內翻摺拉起頸部與尾巴' },
        desc: { en: 'Slide the two thin lower points upward between the front and back wing layers using an inside-reverse fold.', 'zh-TW': '將左右兩條細角由兩側夾層內往上翻折，形成紙鶴修長的脖子與尾巴。' },
        tip: { en: 'Angling them slightly outward (~35°) gives a graceful silhouette.', 'zh-TW': '微微向外傾斜約 35°，身形會最優雅。' },
        badge: 'reverse',
        svg: {
          paper: [
            { pts: [[100,26],[122,94],[100,136],[78,94]], side: 'front' },
            { pts: [[86,120],[40,42],[76,104]], side: 'back' },
            { pts: [[114,120],[160,42],[124,104]], side: 'back' },
            { pts: [[100,26],[122,94],[100,136],[78,94]], side: 'front' }
          ],
          lines: [
            { x1: 72, y1: 112, x2: 96, y2: 100, type: 'V' },
            { x1: 128, y1: 112, x2: 104, y2: 100, type: 'V' }
          ],
          arrows: [
            { d: 'M72,140 C52,118 46,84 44,54', kind: 'push' },
            { d: 'M128,140 C148,118 154,84 156,54', kind: 'push' }
          ]
        }
      },
      {
        title: { en: 'Form the head & beak', 'zh-TW': '內翻摺作出鶴頭與鳥喙' },
        desc: { en: 'Pick either tall point for the neck. Fold its tip down and forward with a small inside-reverse fold to shape the beak.', 'zh-TW': '選一側長角作為頸部，在尖端約 1/4 處做一次小型內翻摺向下彎出鶴頭與喙。' },
        badge: 'reverse',
        svg: {
          paper: [
            { pts: [[100,28],[122,96],[100,136],[78,96]], side: 'mid' },
            { pts: [[86,122],[44,44],[78,104]], side: 'back' },
            { pts: [[114,122],[154,48],[122,104]], side: 'back' },
            { pts: [[154,48],[144,57],[170,62]], side: 'front' },
            { pts: [[100,28],[122,96],[100,136],[78,96]], side: 'front' }
          ],
          lines: [{ x1: 145, y1: 54, x2: 158, y2: 60, type: 'M' }],
          arrows: [{ d: 'M148,36 C162,38 170,46 172,58', kind: 'mountain' }]
        }
      },
      {
        title: { en: 'Spread the wings gently', 'zh-TW': '輕拉雙翼展開紙鶴' },
        desc: { en: 'Fold both wings downward cleanly, then gently pull them outward to inflate the square body slightly.', 'zh-TW': '將前後兩片翅膀向下摺平，再輕輕往兩側拉開，讓中央鶴身略微鼓起，經典紙鶴完成。' },
        tip: { en: 'Lightly curl each wingtip outward for a soaring look.', 'zh-TW': '把翼尖微微向外捲起，紙鶴會更有飛翔感。' },
        badge: 'inflate',
        svg: {
          paper: [
            { pts: [[98,108],[46,28],[88,88]], side: 'mid' },
            { pts: [[98,132],[30,52],[74,104]], side: 'dark' },
            { pts: [[68,104],[130,104],[99,140]], side: 'front' },
            { pts: [[112,126],[130,104],[156,48]], side: 'mid' },
            { pts: [[156,48],[143,58],[174,63]], side: 'front' },
            { pts: [[68,104],[126,104],[54,44]], side: 'back' },
            { pts: [[68,104],[98,104],[54,44]], side: 'backShadow' }
          ],
          lines: [{ x1: 68, y1: 104, x2: 126, y2: 104, type: 'C' }],
          arrows: [
            { d: 'M46,66 L26,56', kind: 'push' },
            { d: 'M158,104 L176,100', kind: 'push' }
          ]
        }
      }
    ]
  },

  // =========================================================================
  // 2. ORIGAMI BOAT — 8 Steps, Beginner (1 dot), 1:√2 sheet
  // =========================================================================
  {
    id: 'boat',
    category: 'play',
    difficulty: 1,
    paper: { w: 70.7, h: 100, ratio: '1:√2', en: 'A4 / 1:√2', 'zh-TW': '長方形 A4' },
    name: {
      en: 'Paper Boat', 'zh-TW': '小紙船', 'zh-CN': '小纸船', ja: '紙の船', ko: '종이배',
      es: 'Barco de papel', pt: 'Barco de papel', fr: 'Bateau', de: 'Papierboot', it: 'Barchetta',
      ru: 'Кораблик', tr: 'Kağıt Gemi', ar: 'قارب ورقي', hi: 'कागज़ की नाव', bn: 'কাগজের নৌকা',
      id: 'Perahu Kertas', vi: 'Thuyền giấy', th: 'เรือกระดาษ'
    },
    timeMin: 3,
    icon: [
      { pts: [[50,24],[66,62],[34,62]], shade: 'mid' },
      { pts: [[14,58],[86,58],[72,76],[28,76]], shade: 'front' },
      { pts: [[14,58],[50,65],[28,76]], shade: 'dark' }
    ],
    cp: {
      w: 70.7, h: 100,
      segments: [
        { x1: 0, y1: 50, x2: 70.7, y2: 50, type: 'V', step: 1, note: { en: 'Main half fold', 'zh-TW': '橫向對摺中線' } },
        { x1: 35.35, y1: 0, x2: 35.35, y2: 100, type: 'C', step: 2, note: { en: 'Vertical alignment line', 'zh-TW': '垂直中心對齊線' } },
        { x1: 35.35, y1: 50, x2: 0, y2: 14.65, type: 'V', step: 3, note: { en: 'Upper left roof crease', 'zh-TW': '左屋頂斜摺' } },
        { x1: 35.35, y1: 50, x2: 70.7, y2: 14.65, type: 'V', step: 3, note: { en: 'Upper right roof crease', 'zh-TW': '右屋頂斜摺' } },
        { x1: 35.35, y1: 50, x2: 0, y2: 85.35, type: 'V', step: 3, note: { en: 'Lower left roof crease', 'zh-TW': '下層左屋頂斜摺' } },
        { x1: 35.35, y1: 50, x2: 70.7, y2: 85.35, type: 'V', step: 3, note: { en: 'Lower right roof crease', 'zh-TW': '下層右屋頂斜摺' } },
        { x1: 0, y1: 14.65, x2: 70.7, y2: 14.65, type: 'M', step: 4, note: { en: 'Back brim fold', 'zh-TW': '背面帽沿上摺' } },
        { x1: 0, y1: 85.35, x2: 70.7, y2: 85.35, type: 'V', step: 4, note: { en: 'Front brim fold', 'zh-TW': '正面帽沿上摺' } },
        { x1: 0, y1: 14.65, x2: 35.35, y2: 50, type: 'C', step: 5, note: { en: 'Hat diamond side', 'zh-TW': '菱形開展邊' } },
        { x1: 35.35, y1: 14.65, x2: 70.7, y2: 50, type: 'V', step: 6, note: { en: 'Hull upper fold', 'zh-TW': '船身對角摺' } },
        { x1: 0, y1: 50, x2: 35.35, y2: 85.35, type: 'V', step: 6, note: { en: 'Hull upper fold', 'zh-TW': '船身對角摺' } },
        { x1: 17.6, y1: 32.3, x2: 53.1, y2: 32.3, type: 'M', step: 7, note: { en: 'Secondary opening crease', 'zh-TW': '二次展平線' } },
        { x1: 17.6, y1: 67.7, x2: 53.1, y2: 67.7, type: 'M', step: 7, note: { en: 'Secondary opening crease', 'zh-TW': '二次展平線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Fold top to bottom', 'zh-TW': '上下對摺' },
        desc: { en: 'Place an A4 (or letter) rectangle vertically and fold the top edge down to meet the bottom edge.', 'zh-TW': '長方形紙直放，將上緣往下對齊下緣對摺。' },
        svg: {
          paper: [{ pts: [[50,24],[150,24],[150,176],[50,176]], side: 'front' }],
          lines: [{ x1: 50, y1: 100, x2: 150, y2: 100, type: 'V' }],
          arrows: [{ d: 'M100,38 C126,64 126,112 100,148', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Mark the vertical center', 'zh-TW': '對摺壓出中心線' },
        desc: { en: 'With the folded crease on top, fold in half left to right, crease gently, and unfold.', 'zh-TW': '摺邊朝上，左右對摺壓出中央垂直線後展開。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[40,56],[160,56],[160,144],[40,144]], side: 'front' }],
          lines: [{ x1: 100, y1: 56, x2: 100, y2: 144, type: 'V' }],
          arrows: [{ d: 'M146,100 C124,80 108,80 86,100', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Fold top corners to center', 'zh-TW': '上方兩角摺向中線' },
        desc: { en: 'Bring the top-left and top-right folded corners straight down to meet the vertical centerline.', 'zh-TW': '將上方左右兩角往下斜摺，兩邊緊貼中央垂直線成尖屋頂狀。' },
        svg: {
          paper: [
            { pts: [[40,56],[160,56],[160,144],[40,144]], side: 'front' },
            { pts: [[100,56],[40,56],[40,116]], side: 'active' },
            { pts: [[100,56],[160,56],[160,116]], side: 'active' }
          ],
          lines: [
            { x1: 100, y1: 56, x2: 100, y2: 144, type: 'C' },
            { x1: 100, y1: 56, x2: 40, y2: 116, type: 'V' },
            { x1: 100, y1: 56, x2: 160, y2: 116, type: 'V' }
          ],
          arrows: [
            { d: 'M52,68 C62,84 78,94 94,96', kind: 'valley' },
            { d: 'M148,68 C138,84 122,94 106,96', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold both brims upward', 'zh-TW': '前後底邊向上摺' },
        desc: { en: 'Fold the front bottom rectangular strip straight up along the triangles. Flip and fold the back strip up too.', 'zh-TW': '把正面下方的長方形邊條往上摺平。翻面把背面另一條也同樣往上摺成紙帽狀。' },
        svg: {
          paper: [
            { pts: [[100,56],[160,116],[160,144],[40,144],[40,116]], side: 'front' },
            { pts: [[100,56],[100,116],[40,116]], side: 'mid' },
            { pts: [[100,56],[160,116],[100,116]], side: 'dark' }
          ],
          lines: [{ x1: 40, y1: 116, x2: 160, y2: 116, type: 'V' }],
          arrows: [{ d: 'M100,138 L100,104', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Open the hat into a square', 'zh-TW': '撐開底部壓成菱形' },
        desc: { en: 'Insert your thumbs inside the bottom opening and pull front and back apart until the hat flattens into a diamond.', 'zh-TW': '雙手伸進紙帽底部開口往前後拉開，順勢壓平成為正方形／菱形，藏好側邊小角。' },
        svg: {
          paper: [
            { pts: [[100,40],[160,100],[100,160],[40,100]], side: 'front' },
            { pts: [[40,100],[160,100],[100,134]], side: 'back' },
            { pts: [[40,100],[160,100],[100,120]], side: 'mid' }
          ],
          lines: [{ x1: 40, y1: 100, x2: 160, y2: 100, type: 'C' }],
          arrows: [
            { d: 'M52,100 L30,100', kind: 'push' },
            { d: 'M148,100 L170,100', kind: 'push' }
          ]
        }
      },
      {
        title: { en: 'Fold lower flaps up to top', 'zh-TW': '前後下角往上對摺' },
        desc: { en: 'Fold the front lower point all the way up to the top corner. Flip over and repeat on the back side.', 'zh-TW': '將正面下方尖角向上對齊頂點摺平，翻面重複形成一個小三角形。' },
        badge: 'flip',
        svg: {
          paper: [
            { pts: [[100,40],[160,100],[100,160],[40,100]], side: 'front' },
            { pts: [[40,100],[160,100],[100,160]], side: 'active' }
          ],
          lines: [{ x1: 40, y1: 100, x2: 160, y2: 100, type: 'V' }],
          arrows: [{ d: 'M100,150 C116,120 116,86 100,52', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Open into a smaller diamond', 'zh-TW': '再次撐開壓為小菱形' },
        desc: { en: 'Open the bottom pocket of the triangle again and press it flat into a smaller diamond.', 'zh-TW': '再次從三角形底部開口撐開，前後壓平形成較小的菱形。' },
        svg: {
          paper: [
            { pts: [[100,54],[146,100],[100,146],[54,100]], side: 'front' },
            { pts: [[100,54],[146,100],[100,100]], side: 'mid' },
            { pts: [[100,54],[54,100],[100,100]], side: 'dark' }
          ],
          lines: [{ x1: 100, y1: 54, x2: 100, y2: 146, type: 'C' }],
          arrows: [{ d: 'M72,118 L52,138', kind: 'push' }, { d: 'M128,118 L148,138', kind: 'push' }]
        }
      },
      {
        title: { en: 'Pull out the sides', 'zh-TW': '拉開兩端船舷成型' },
        desc: { en: 'Grip the left and right upper tips and gently pull outward while straightening the center sail and hull bottom.', 'zh-TW': '捏住上方左右兩角輕輕往外側拉開，整理中央三角形船帆與底部船艙，小紙船完成！' },
        tip: { en: 'Pinch the front and back prows gently to help it sit upright on a desk or water.', 'zh-TW': '輕壓前後船頭摺痕，小船就能穩穩站立或漂浮。' },
        badge: 'inflate',
        svg: {
          paper: [
            { pts: [[100,56],[134,124],[66,124]], side: 'back' },
            { pts: [[26,112],[174,112],[148,150],[52,150]], side: 'front' },
            { pts: [[26,112],[100,126],[52,150]], side: 'dark' },
            { pts: [[174,112],[100,126],[148,150]], side: 'mid' }
          ],
          lines: [{ x1: 52, y1: 150, x2: 148, y2: 150, type: 'C' }],
          arrows: [
            { d: 'M52,98 L24,98', kind: 'push' },
            { d: 'M148,98 L176,98', kind: 'push' }
          ]
        }
      }
    ]
  },

  // =========================================================================
  // 3. SAMURAI HELMET (KABUTO) — 7 Steps, Beginner (1 dot), 1:1
  // =========================================================================
  {
    id: 'kabuto',
    category: 'everyday',
    difficulty: 1,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Samurai Helmet', 'zh-TW': '武士頭盔', 'zh-CN': '武士头盔', ja: '兜（かぶと）', ko: '사무라이 투구',
      es: 'Casco samurái', pt: 'Elmo samurai', fr: 'Casque samouraï', de: 'Samurai-Helm', it: 'Elmo samurai',
      ru: 'Шлем самурая', tr: 'Samuray Miğferi', ar: 'خوذة الساموراي', hi: 'समुराई हेलमेट', bn: 'সামুরাই শিরস্ত্রাণ',
      id: 'Helm Samurai', vi: 'Mũ Samurai', th: 'หมวกซามูไร'
    },
    timeMin: 3,
    icon: [
      { pts: [[50,24],[82,58],[50,74],[18,58]], shade: 'front' },
      { pts: [[50,36],[20,30],[40,56]], shade: 'mid' },
      { pts: [[50,36],[80,30],[60,56]], shade: 'mid' },
      { pts: [[24,62],[76,62],[82,74],[18,74]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 0, y1: 100, x2: 100, y2: 0, type: 'V', step: 1, note: { en: 'Main diagonal triangle fold', 'zh-TW': '主對角線對摺' } },
        { x1: 50, y1: 0, x2: 50, y2: 50, type: 'V', step: 2, note: { en: 'Side wing crease', 'zh-TW': '側面角下摺線' } },
        { x1: 0, y1: 50, x2: 50, y2: 50, type: 'V', step: 2, note: { en: 'Side wing crease', 'zh-TW': '側面角下摺線' } },
        { x1: 50, y1: 0, x2: 100, y2: 50, type: 'V', step: 3, note: { en: 'Return upward crease', 'zh-TW': '角尖回折上提' } },
        { x1: 0, y1: 50, x2: 50, y2: 100, type: 'V', step: 3, note: { en: 'Return upward crease', 'zh-TW': '角尖回折上提' } },
        { x1: 22, y1: 22, x2: 40, y2: 40, type: 'V', step: 4, note: { en: 'Horn angle crease', 'zh-TW': '鍬形犄角外折' } },
        { x1: 60, y1: 60, x2: 78, y2: 78, type: 'V', step: 4, note: { en: 'Horn angle crease', 'zh-TW': '鍬形犄角外折' } },
        { x1: 14, y1: 50, x2: 50, y2: 86, type: 'V', step: 5, note: { en: 'First visor fold', 'zh-TW': '頭盔帽緣上摺' } },
        { x1: 18, y1: 64, x2: 36, y2: 82, type: 'V', step: 6, note: { en: 'Locked brow fold', 'zh-TW': '鎖定額飾反摺' } },
        { x1: 50, y1: 14, x2: 86, y2: 50, type: 'M', step: 7, note: { en: 'Back flap tuck', 'zh-TW': '後擺內塞折線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Fold diagonally into a triangle', 'zh-TW': '對角摺成大三角形' },
        desc: { en: 'With the colored side outside, fold the square diagonally in half so the folded edge is on top.', 'zh-TW': '色面朝外，將正方形紙對角摺成等腰直角三角形，頂點朝下。' },
        svg: {
          paper: [{ pts: [[100,26],[174,100],[100,174],[26,100]], side: 'front' }],
          lines: [{ x1: 26, y1: 100, x2: 174, y2: 100, type: 'V' }],
          arrows: [{ d: 'M100,40 C124,62 124,106 100,150', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Fold side corners down', 'zh-TW': '左右兩角向下摺' },
        desc: { en: 'Bring the left and right corners down to meet the bottom center point, forming a diamond.', 'zh-TW': '將左右兩角往下對齊下方尖端，收合為正方形菱形。' },
        svg: {
          paper: [
            { pts: [[26,64],[174,64],[100,148]], side: 'front' },
            { pts: [[26,64],[100,64],[63,106]], side: 'active' },
            { pts: [[174,64],[100,64],[137,106]], side: 'active' }
          ],
          lines: [
            { x1: 100, y1: 64, x2: 63, y2: 106, type: 'V' },
            { x1: 100, y1: 64, x2: 137, y2: 106, type: 'V' }
          ],
          arrows: [
            { d: 'M46,74 C52,102 68,124 88,136', kind: 'valley' },
            { d: 'M154,74 C148,102 132,124 112,136', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold bottom flaps back up', 'zh-TW': '下尖角向上摺回' },
        desc: { en: 'Fold both front lower flaps straight back up to meet the top point.', 'zh-TW': '將下方左右兩片尖角沿中線向上摺平，對齊頂端。' },
        svg: {
          paper: [
            { pts: [[100,40],[160,100],[100,160],[40,100]], side: 'front' },
            { pts: [[100,100],[100,160],[40,100]], side: 'mid' },
            { pts: [[100,100],[160,100],[100,160]], side: 'dark' }
          ],
          lines: [{ x1: 40, y1: 100, x2: 160, y2: 100, type: 'V' }],
          arrows: [
            { d: 'M78,144 L78,66', kind: 'valley' },
            { d: 'M122,144 L122,66', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Angle out the horns', 'zh-TW': '斜折出武士鍬形雙角' },
        desc: { en: 'Fold the two top flaps outward at a crisp diagonal angle to create the samurai crest horns.', 'zh-TW': '把上方兩片尖角略微朝外斜摺，做出帥氣的武士頭盔犄角。' },
        svg: {
          paper: [
            { pts: [[100,40],[160,100],[100,160],[40,100]], side: 'front' },
            { pts: [[100,40],[100,100],[40,100]], side: 'mid' },
            { pts: [[100,40],[160,100],[100,100]], side: 'dark' }
          ],
          lines: [
            { x1: 100, y1: 92, x2: 66, y2: 52, type: 'V' },
            { x1: 100, y1: 92, x2: 134, y2: 52, type: 'V' }
          ],
          arrows: [
            { d: 'M84,54 L56,52', kind: 'valley' },
            { d: 'M116,54 L144,52', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold the front brim up', 'zh-TW': '正面底角上摺帽沿' },
        desc: { en: 'Leave about 1.5 cm below the horn intersection and fold the front bottom triangle upward.', 'zh-TW': '將正面最下方單層尖角向上摺，尖端停在頂角下方一點點保留層次。' },
        svg: {
          paper: [
            { pts: [[100,44],[160,104],[100,164],[40,104]], side: 'front' },
            { pts: [[100,90],[46,42],[76,94]], side: 'mid' },
            { pts: [[100,90],[154,42],[124,94]], side: 'mid' }
          ],
          lines: [{ x1: 58, y1: 122, x2: 142, y2: 122, type: 'V' }],
          arrows: [{ d: 'M100,154 L100,94', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Fold the visor band up again', 'zh-TW': '再次上摺固定前額' },
        desc: { en: 'Fold the horizontal bottom edge upward once more to lock the base of the horns cleanly.', 'zh-TW': '將剛才形成的水平底緣再向上摺起一截，鎖住雙角根部並展現頭盔眉簷。' },
        svg: {
          paper: [
            { pts: [[100,46],[162,108],[146,124],[54,124],[38,108]], side: 'front' },
            { pts: [[100,88],[46,42],[78,94]], side: 'mid' },
            { pts: [[100,88],[154,42],[122,94]], side: 'mid' },
            { pts: [[56,124],[144,124],[100,78]], side: 'back' }
          ],
          lines: [{ x1: 42, y1: 112, x2: 158, y2: 112, type: 'V' }],
          arrows: [{ d: 'M100,122 L100,98', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Tuck the back flap inside', 'zh-TW': '將後方底角反塞內側' },
        desc: { en: 'Fold the remaining rear bottom flap upward and tuck it neatly inside the helmet crown. Gently open the helmet!', 'zh-TW': '把背面底角往上摺並塞入頭盔內部夾層固定，輕輕撐開立體輪廓即完成！' },
        badge: 'inflate',
        svg: {
          paper: [
            { pts: [[100,44],[164,108],[152,134],[48,134],[36,108]], side: 'front' },
            { pts: [[100,82],[40,36],[78,96]], side: 'mid' },
            { pts: [[100,82],[160,36],[122,96]], side: 'mid' },
            { pts: [[48,110],[152,110],[156,136],[44,136]], side: 'dark' }
          ],
          lines: [{ x1: 48, y1: 110, x2: 152, y2: 110, type: 'C' }],
          arrows: [{ d: 'M100,156 L100,124', kind: 'mountain' }]
        }
      }
    ]
  },

  // =========================================================================
  // 4. CLASSIC GLIDER AIRPLANE — 7 Steps, Beginner (1 dot), A4 1:√2
  // =========================================================================
  {
    id: 'plane',
    category: 'play',
    difficulty: 1,
    paper: { w: 70.7, h: 100, ratio: '1:√2', en: 'A4 / 1:√2', 'zh-TW': '長方形 A4' },
    name: {
      en: 'Paper Airplane', 'zh-TW': '滑翔紙飛機', 'zh-CN': '滑翔纸飞机', ja: '紙飛行機', ko: '종이비행기',
      es: 'Avión de papel', pt: 'Avião de papel', fr: 'Avion en papier', de: 'Papierflieger', it: 'Aeroplano',
      ru: 'Самолётик', tr: 'Kağıt Uçak', ar: 'طائرة ورقية', hi: 'कागज़ का हवाई जहाज़', bn: 'কাগজের বিমান',
      id: 'Pesawat Kertas', vi: 'Máy bay giấy', th: 'เครื่องบินกระดาษ'
    },
    timeMin: 2,
    icon: [
      { pts: [[50,12],[78,76],[50,62]], shade: 'front' },
      { pts: [[50,12],[22,76],[50,62]], shade: 'mid' },
      { pts: [[50,62],[50,84],[60,68]], shade: 'dark' }
    ],
    cp: {
      w: 70.7, h: 100,
      segments: [
        { x1: 35.35, y1: 0, x2: 35.35, y2: 100, type: 'M', step: 1, note: { en: 'Center fuselage keel', 'zh-TW': '機身中軸山線' } },
        { x1: 35.35, y1: 0, x2: 0, y2: 35.35, type: 'V', step: 2, note: { en: 'Left nose fold', 'zh-TW': '左機頭斜摺' } },
        { x1: 35.35, y1: 0, x2: 70.7, y2: 35.35, type: 'V', step: 2, note: { en: 'Right nose fold', 'zh-TW': '右機頭斜摺' } },
        { x1: 35.35, y1: 0, x2: 0, y2: 85.35, type: 'V', step: 3, note: { en: 'Left dart narrowing', 'zh-TW': '左翼前緣收尖' } },
        { x1: 35.35, y1: 0, x2: 70.7, y2: 85.35, type: 'V', step: 3, note: { en: 'Right dart narrowing', 'zh-TW': '右翼前緣收尖' } },
        { x1: 30, y1: 0, x2: 0, y2: 100, type: 'V', step: 5, note: { en: 'Left wing hinge', 'zh-TW': '左機翼外翻摺線' } },
        { x1: 40.7, y1: 0, x2: 70.7, y2: 100, type: 'V', step: 5, note: { en: 'Right wing hinge', 'zh-TW': '右機翼外翻摺線' } },
        { x1: 10, y1: 68, x2: 6, y2: 100, type: 'M', step: 6, note: { en: 'Left stabilizer winglet', 'zh-TW': '左翼端小翼' } },
        { x1: 60.7, y1: 68, x2: 64.7, y2: 100, type: 'M', step: 6, note: { en: 'Right stabilizer winglet', 'zh-TW': '右翼端小翼' } }
      ]
    },
    steps: [
      {
        title: { en: 'Crease the centerline', 'zh-TW': '先壓出中央對稱線' },
        desc: { en: 'Fold the sheet in half lengthwise, crease firmly, and unfold flat.', 'zh-TW': '長方形紙直放，沿長邊對摺壓實後展開。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[48,20],[152,20],[152,180],[48,180]], side: 'front' }],
          lines: [{ x1: 100, y1: 20, x2: 100, y2: 180, type: 'V' }],
          arrows: [{ d: 'M140,100 C122,76 106,76 86,100', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Fold top corners to center', 'zh-TW': '上方兩角摺向中線' },
        desc: { en: 'Bring both upper corners down to align snugly against the vertical centerline.', 'zh-TW': '將左上與右上兩角往內斜摺，緊貼中央垂直線成箭頭尖角。' },
        svg: {
          paper: [
            { pts: [[48,20],[152,20],[152,180],[48,180]], side: 'front' },
            { pts: [[100,20],[48,20],[48,72]], side: 'active' },
            { pts: [[100,20],[152,20],[152,72]], side: 'active' }
          ],
          lines: [
            { x1: 100, y1: 20, x2: 100, y2: 180, type: 'C' },
            { x1: 100, y1: 20, x2: 48, y2: 72, type: 'V' },
            { x1: 100, y1: 20, x2: 152, y2: 72, type: 'V' }
          ],
          arrows: [
            { d: 'M58,34 C68,48 80,58 94,62', kind: 'valley' },
            { d: 'M142,34 C132,48 120,58 106,62', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold angled edges to center again', 'zh-TW': '再次將斜邊摺向中線' },
        desc: { en: 'Fold the newly formed diagonal edges inward to meet the center crease for a sleek dart nose.', 'zh-TW': '將剛才形成的兩側斜邊再次往中線對摺，讓機頭更修長流線。' },
        svg: {
          paper: [
            { pts: [[100,20],[152,72],[152,180],[48,180],[48,72]], side: 'front' },
            { pts: [[100,20],[48,72],[100,72]], side: 'mid' },
            { pts: [[100,20],[152,72],[100,72]], side: 'dark' }
          ],
          lines: [
            { x1: 100, y1: 20, x2: 100, y2: 180, type: 'C' },
            { x1: 100, y1: 20, x2: 52, y2: 146, type: 'V' },
            { x1: 100, y1: 20, x2: 148, y2: 146, type: 'V' }
          ],
          arrows: [
            { d: 'M62,92 C72,98 84,102 96,100', kind: 'valley' },
            { d: 'M138,92 C128,98 116,102 104,100', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold in half backward', 'zh-TW': '沿中線向後對摺機身' },
        desc: { en: 'Close the airplane away from you along the centerline so the layered folds sit inside the keel.', 'zh-TW': '沿中央垂直線做山線向後對摺，將層次收進機身底部。' },
        svg: {
          paper: [
            { pts: [[100,20],[148,146],[152,180],[48,180],[52,146]], side: 'front' },
            { pts: [[100,20],[100,180],[48,180],[52,146]], side: 'mid' }
          ],
          lines: [{ x1: 100, y1: 20, x2: 100, y2: 180, type: 'M' }],
          arrows: [{ d: 'M136,120 C118,98 92,98 76,120', kind: 'mountain' }]
        }
      },
      {
        title: { en: 'Fold the wings down', 'zh-TW': '左右對摺出寬闊機翼' },
        desc: { en: 'Rotate sideways. Fold each wing edge down cleanly parallel to the bottom fuselage ridge, leaving ~2 cm body depth.', 'zh-TW': '橫放機身，將左右兩片機翼向下對摺與機腹平行，保留約 2 公分高的機身龍骨。' },
        svg: {
          paper: [
            { pts: [[100,24],[152,174],[100,174]], side: 'front' },
            { pts: [[100,24],[136,174],[100,174]], side: 'dark' }
          ],
          lines: [{ x1: 100, y1: 24, x2: 120, y2: 174, type: 'V' }],
          arrows: [{ d: 'M138,118 L108,136', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Fold small wingtip stabilizers', 'zh-TW': '摺出左右翼端小翼' },
        desc: { en: 'Bend the outer 1 cm of both trailing wing edges slightly upward for straighter, longer glide.', 'zh-TW': '將兩側翼尖各往上輕摺約 1 公分垂直小翼，可顯著提升飛行穩定度。' },
        svg: {
          paper: [
            { pts: [[100,24],[164,158],[100,144],[36,158]], side: 'front' },
            { pts: [[100,24],[100,144],[36,158]], side: 'mid' }
          ],
          lines: [
            { x1: 42, y1: 132, x2: 36, y2: 158, type: 'V' },
            { x1: 158, y1: 132, x2: 164, y2: 158, type: 'V' }
          ],
          arrows: [
            { d: 'M42,148 L54,132', kind: 'valley' },
            { d: 'M158,148 L146,132', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Open wings to a slight Y angle', 'zh-TW': '展開機翼呈現微上反角' },
        desc: { en: 'Open both wings slightly above horizontal (~10° dihedral). Hold the center keel and toss gently forward.', 'zh-TW': '把兩翼調整成略微上揚的 Y 字形上反角，輕輕水平向前推出即可滑翔。' },
        tip: { en: 'If it dives downward, curl the very back edge of both wings up a hair.', 'zh-TW': '如果飛行時一直俯衝，將機翼後緣微微向上翹一點就能拉平航線。' },
        svg: {
          paper: [
            { pts: [[100,104],[22,82],[100,130],[178,82]], side: 'front' },
            { pts: [[100,104],[100,152],[86,126]], side: 'dark' },
            { pts: [[100,104],[178,82],[100,130]], side: 'mid' }
          ],
          lines: [{ x1: 100, y1: 104, x2: 100, y2: 152, type: 'C' }],
          arrows: [
            { d: 'M44,104 L44,74', kind: 'push' },
            { d: 'M156,104 L156,74', kind: 'push' }
          ]
        }
      }
    ]
  },

  // =========================================================================
  // 5. FORTUNE TELLER — 8 Steps, Beginner (1 dot), 1:1
  // =========================================================================
  {
    id: 'fortune',
    category: 'play',
    difficulty: 1,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Fortune Teller', 'zh-TW': '東南西北', 'zh-CN': '东南西北', ja: 'パクパク', ko: '동서남북',
      es: 'Comecocos', pt: 'Come-come', fr: 'Cocotte', de: 'Himmel und Hölle', it: 'Inferno e Paradiso',
      ru: 'Гадалка', tr: 'Tuzluk', ar: 'لعبة الحظ', hi: 'भविष्यवक्ता', bn: 'ভাগ্যগণক',
      id: 'Ramalan Kertas', vi: 'Đông Tây Nam Bắc', th: 'ทายใจกระดาษ'
    },
    timeMin: 4,
    icon: [
      { pts: [[24,38],[50,22],[76,38],[50,54]], shade: 'mid' },
      { pts: [[24,38],[50,54],[50,80],[26,64]], shade: 'front' },
      { pts: [[76,38],[50,54],[50,80],[74,64]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'V', step: 1, note: { en: 'Diagonal guide', 'zh-TW': '對角參考摺痕' } },
        { x1: 100, y1: 0, x2: 0, y2: 100, type: 'V', step: 1, note: { en: 'Diagonal guide', 'zh-TW': '對角參考摺痕' } },
        { x1: 50, y1: 0, x2: 50, y2: 100, type: 'V', step: 2, note: { en: 'Center guide', 'zh-TW': '垂直中心摺痕' } },
        { x1: 0, y1: 50, x2: 100, y2: 50, type: 'V', step: 2, note: { en: 'Center guide', 'zh-TW': '水平中心摺痕' } },
        // Blintz 1 (outer diamond)
        { x1: 50, y1: 0, x2: 100, y2: 50, type: 'V', step: 3, note: { en: 'Blintz fold 1', 'zh-TW': '第一次四角向內摺' } },
        { x1: 100, y1: 50, x2: 50, y2: 100, type: 'V', step: 3, note: { en: 'Blintz fold 1', 'zh-TW': '第一次四角向內摺' } },
        { x1: 50, y1: 100, x2: 0, y2: 50, type: 'V', step: 3, note: { en: 'Blintz fold 1', 'zh-TW': '第一次四角向內摺' } },
        { x1: 0, y1: 50, x2: 50, y2: 0, type: 'V', step: 3, note: { en: 'Blintz fold 1', 'zh-TW': '第一次四角向內摺' } },
        // Blintz 2 (inner square, back side)
        { x1: 25, y1: 25, x2: 75, y2: 25, type: 'M', step: 5, note: { en: 'Blintz fold 2', 'zh-TW': '第二次四角內摺' } },
        { x1: 75, y1: 25, x2: 75, y2: 75, type: 'M', step: 5, note: { en: 'Blintz fold 2', 'zh-TW': '第二次四角內摺' } },
        { x1: 75, y1: 75, x2: 25, y2: 75, type: 'M', step: 5, note: { en: 'Blintz fold 2', 'zh-TW': '第二次四角內摺' } },
        { x1: 25, y1: 75, x2: 25, y2: 25, type: 'M', step: 5, note: { en: 'Blintz fold 2', 'zh-TW': '第二次四角內摺' } },
        // Hinge creases
        { x1: 25, y1: 50, x2: 75, y2: 50, type: 'M', step: 6, note: { en: 'Finger pocket hinge', 'zh-TW': '手指開合樞紐線' } },
        { x1: 50, y1: 25, x2: 50, y2: 75, type: 'M', step: 6, note: { en: 'Finger pocket hinge', 'zh-TW': '手指開合樞紐線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Crease both diagonals', 'zh-TW': '先摺兩條對角線' },
        desc: { en: 'Start color-side down. Fold both diagonals one at a time, press firmly, then unfold.', 'zh-TW': '色面朝下，依序對摺兩條對角線後展開，標記中心點。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' }],
          lines: [
            { x1: 34, y1: 34, x2: 166, y2: 166, type: 'V' },
            { x1: 166, y1: 34, x2: 34, y2: 166, type: 'V' }
          ],
          arrows: [{ d: 'M144,54 L66,134', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Crease both centerlines', 'zh-TW': '再摺十字中心線' },
        desc: { en: 'Fold horizontally and vertically in half, crease firmly, and unfold to locate the exact center.', 'zh-TW': '水平與垂直各對摺一次並展開，形成八等分參考線。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' }],
          lines: [
            { x1: 34, y1: 34, x2: 166, y2: 166, type: 'C' },
            { x1: 166, y1: 34, x2: 34, y2: 166, type: 'C' },
            { x1: 100, y1: 34, x2: 100, y2: 166, type: 'V' },
            { x1: 34, y1: 100, x2: 166, y2: 100, type: 'V' }
          ],
          dots: [[100,100]]
        }
      },
      {
        title: { en: 'Fold all four corners in', 'zh-TW': '四個角向中心點對摺' },
        desc: { en: 'Fold every outer corner accurately into the center intersection (blintz base).', 'zh-TW': '將四個頂角依序精準摺向紙面正中心交點。' },
        svg: {
          paper: [
            { pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' },
            { pts: [[100,34],[166,100],[100,166],[34,100]], side: 'active' }
          ],
          lines: [
            { x1: 100, y1: 34, x2: 166, y2: 100, type: 'V' },
            { x1: 166, y1: 100, x2: 100, y2: 166, type: 'V' },
            { x1: 100, y1: 166, x2: 34, y2: 100, type: 'V' },
            { x1: 34, y1: 100, x2: 100, y2: 34, type: 'V' }
          ],
          arrows: [
            { d: 'M44,44 L86,86', kind: 'valley' },
            { d: 'M156,44 L114,86', kind: 'valley' },
            { d: 'M156,156 L114,114', kind: 'valley' },
            { d: 'M44,156 L86,114', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Flip the smaller square over', 'zh-TW': '整張翻到背面' },
        desc: { en: 'Turn the entire folded square over so the four smooth triangles face down and the flat back faces you.', 'zh-TW': '保持摺好的四角緊密，整張翻面讓平整無縫隙的一面朝上。' },
        badge: 'flip',
        svg: {
          paper: [{ pts: [[50,50],[150,50],[150,150],[50,150]], side: 'front' }],
          lines: [
            { x1: 100, y1: 50, x2: 100, y2: 150, type: 'C' },
            { x1: 50, y1: 100, x2: 150, y2: 100, type: 'C' }
          ],
          arrows: [{ d: 'M156,74 C178,100 178,120 156,140', kind: 'flip' }]
        }
      },
      {
        title: { en: 'Fold all four corners in again', 'zh-TW': '再次將四角摺向中心' },
        desc: { en: 'Repeat the blintz fold on this side: bring all four corners into the center to make an even smaller square.', 'zh-TW': '同樣將四個角往正中心交點摺齊，縮小為手掌大小的正方形。' },
        svg: {
          paper: [
            { pts: [[50,50],[150,50],[150,150],[50,150]], side: 'front' },
            { pts: [[100,50],[150,100],[100,150],[50,100]], side: 'back' }
          ],
          lines: [
            { x1: 100, y1: 50, x2: 150, y2: 100, type: 'V' },
            { x1: 150, y1: 100, x2: 100, y2: 150, type: 'V' },
            { x1: 100, y1: 150, x2: 50, y2: 100, type: 'V' },
            { x1: 50, y1: 100, x2: 100, y2: 50, type: 'V' }
          ],
          arrows: [
            { d: 'M58,58 L88,88', kind: 'valley' },
            { d: 'M142,58 L112,88', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold in half both ways', 'zh-TW': '橫豎對摺鬆開關節' },
        desc: { en: 'Fold the square in half horizontally, press well, unfold, then fold vertically to loosen the four pocket hinges.', 'zh-TW': '將方形橫向對摺壓實再展開，接著直向對摺，讓四個指袋活動順暢。' },
        svg: {
          paper: [
            { pts: [[60,60],[140,60],[140,140],[60,140]], side: 'front' },
            { pts: [[60,60],[140,60],[100,100]], side: 'mid' },
            { pts: [[60,140],[140,140],[100,100]], side: 'dark' }
          ],
          lines: [
            { x1: 60, y1: 100, x2: 140, y2: 100, type: 'V' },
            { x1: 100, y1: 60, x2: 100, y2: 140, type: 'V' }
          ],
          arrows: [{ d: 'M100,136 C116,112 116,88 100,64', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Slip fingers into the four pockets', 'zh-TW': '套入四個方形指袋' },
        desc: { en: 'Slide thumbs and index fingers under the four outer square flaps on the underside.', 'zh-TW': '將雙手的拇指與食指從底部四個方形口袋伸進去撐起。' },
        svg: {
          paper: [
            { pts: [[56,56],[98,56],[98,98],[56,98]], side: 'front' },
            { pts: [[102,56],[144,56],[144,98],[102,98]], side: 'mid' },
            { pts: [[56,102],[98,102],[98,144],[56,144]], side: 'dark' },
            { pts: [[102,102],[144,102],[144,144],[102,144]], side: 'front' }
          ],
          lines: [],
          arrows: [
            { d: 'M40,40 L72,72', kind: 'push' },
            { d: 'M160,40 L128,72', kind: 'push' },
            { d: 'M40,160 L72,128', kind: 'push' },
            { d: 'M160,160 L128,128', kind: 'push' }
          ]
        }
      },
      {
        title: { en: 'Pinch together to open & play', 'zh-TW': '向內聚攏即可開合遊玩' },
        desc: { en: 'Bring all four fingers gently together so the center lifts into a peak. Open north-south and east-west to play!', 'zh-TW': '四指輕輕往中央靠攏，就能上下、左右開合遊玩「東南西北」或寫上小驚喜！' },
        badge: 'inflate',
        svg: {
          paper: [
            { pts: [[48,86],[100,48],[152,86],[100,116]], side: 'mid' },
            { pts: [[48,86],[100,116],[100,158],[52,126]], side: 'front' },
            { pts: [[152,86],[100,116],[100,158],[148,126]], side: 'dark' }
          ],
          lines: [{ x1: 100, y1: 48, x2: 100, y2: 158, type: 'C' }],
          arrows: [
            { d: 'M28,104 L52,104', kind: 'push' },
            { d: 'M172,104 L148,104', kind: 'push' }
          ]
        }
      }
    ]
  },

  // =========================================================================
  // 6. JUMPING FROG — 10 Steps, Intermediate (2 dots), 1:1
  // =========================================================================
  {
    id: 'frog',
    category: 'animals',
    difficulty: 2,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Jumping Frog', 'zh-TW': '跳跳蛙', 'zh-CN': '跳跳蛙', ja: 'ぴょんぴょんガエル', ko: '점프 개구리',
      es: 'Rana saltarina', pt: 'Sapo saltitante', fr: 'Grenouille sauteuse', de: 'Hüpfender Frosch', it: 'Rana salterina',
      ru: 'Прыгающая лягушка', tr: 'Zıplayan Kurbağa', ar: 'ضفدع قافز', hi: 'कूदने वाला मेंढक', bn: 'লাফানো ব্যাঙ',
      id: 'Katak Lompat', vi: 'Ếch nhảy', th: 'กบกระโดด'
    },
    timeMin: 6,
    icon: [
      { pts: [[50,24],[74,48],[62,74],[38,74],[26,48]], shade: 'front' },
      { pts: [[26,48],[16,38],[34,36]], shade: 'mid' },
      { pts: [[74,48],[84,38],[66,36]], shade: 'mid' },
      { pts: [[38,74],[24,80],[44,82]], shade: 'dark' },
      { pts: [[62,74],[76,80],[56,82]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        // Step 1: Center vertical fold
        { x1: 50, y1: 0, x2: 50, y2: 100, type: 'C', step: 1, note: { en: 'Body symmetry line', 'zh-TW': '青蛙中軸對稱線' } },
        // Step 2: Upper half diagonal X
        { x1: 0, y1: 0, x2: 100, y2: 50, type: 'V', step: 2, note: { en: 'Upper diagonal crease', 'zh-TW': '上半對角線谷線' } },
        { x1: 100, y1: 0, x2: 0, y2: 50, type: 'V', step: 2, note: { en: 'Upper diagonal crease', 'zh-TW': '上半對角線谷線' } },
        // Step 3: Waterbomb horizontal crease
        { x1: 0, y1: 25, x2: 100, y2: 25, type: 'M', step: 3, note: { en: 'Waterbomb spine', 'zh-TW': '水炸彈收合山線' } },
        // Step 4: Collapse upper triangle base
        { x1: 0, y1: 50, x2: 100, y2: 50, type: 'C', step: 4, note: { en: 'Upper head base line', 'zh-TW': '蛙頭底基準線' } },
        // Step 5: Front legs angled outward
        { x1: 50, y1: 0, x2: 18, y2: 50, type: 'V', step: 5, note: { en: 'Left front leg fold', 'zh-TW': '左前腳外翻線' } },
        { x1: 50, y1: 0, x2: 82, y2: 50, type: 'V', step: 5, note: { en: 'Right front leg fold', 'zh-TW': '右前腳外翻線' } },
        // Step 6: Side body slimming
        { x1: 25, y1: 50, x2: 25, y2: 100, type: 'V', step: 6, note: { en: 'Left torso fold', 'zh-TW': '左側身體內摺' } },
        { x1: 75, y1: 50, x2: 75, y2: 100, type: 'V', step: 6, note: { en: 'Right torso fold', 'zh-TW': '右側身體內摺' } },
        // Step 7: Lower torso fold up
        { x1: 25, y1: 75, x2: 75, y2: 75, type: 'V', step: 7, note: { en: 'Hind fold hinge', 'zh-TW': '後腿對摺線' } },
        // Step 8: Back-leg spring pleat
        { x1: 25, y1: 62.5, x2: 75, y2: 62.5, type: 'M', step: 8, note: { en: 'Spring accordion fold', 'zh-TW': '彈簧蓄力山線' } },
        { x1: 25, y1: 87.5, x2: 75, y2: 87.5, type: 'V', step: 8, note: { en: 'Spring seat crease', 'zh-TW': '後座谷線' } },
        // Step 9: Back feet out
        { x1: 25, y1: 75, x2: 40, y2: 100, type: 'V', step: 9, note: { en: 'Left hind foot angle', 'zh-TW': '左後趾外斜線' } },
        { x1: 75, y1: 75, x2: 60, y2: 100, type: 'V', step: 9, note: { en: 'Right hind foot angle', 'zh-TW': '右後趾外斜線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Crease vertical centerline', 'zh-TW': '垂直對摺出中線' },
        desc: { en: 'Place a crisp square color-side up. Fold left edge to right edge, crease sharply, and unfold.', 'zh-TW': '正方形紙色面朝上，左右對摺壓實後展開。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'front' }],
          lines: [{ x1: 100, y1: 34, x2: 100, y2: 166, type: 'V' }],
          arrows: [{ d: 'M148,100 C128,74 108,74 88,100', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Fold upper X diagonals', 'zh-TW': '上方區塊摺出 X 對角' },
        desc: { en: 'Fold the top edge down diagonally so top-left touches the right middle edge, unfold, then mirror on the other side.', 'zh-TW': '將左上角斜摺向右側中段壓實展開，再將右上角向左側對稱摺出 X 摺痕。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'front' }],
          lines: [
            { x1: 34, y1: 34, x2: 166, y2: 100, type: 'V' },
            { x1: 166, y1: 34, x2: 34, y2: 100, type: 'V' },
            { x1: 100, y1: 34, x2: 100, y2: 166, type: 'C' }
          ],
          arrows: [{ d: 'M46,44 C78,56 122,72 152,88', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Reverse-crease horizontal line', 'zh-TW': '翻面壓出水平交點線' },
        desc: { en: 'Flip over and fold the top edge down straight across the X intersection, then unfold.', 'zh-TW': '翻面，將上緣向下對摺並正好通過 X 交叉點，壓實後展開。' },
        badge: 'flip',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' }],
          lines: [
            { x1: 34, y1: 34, x2: 166, y2: 100, type: 'C' },
            { x1: 166, y1: 34, x2: 34, y2: 100, type: 'C' },
            { x1: 34, y1: 67, x2: 166, y2: 67, type: 'M' }
          ],
          dots: [[100,67]]
        }
      },
      {
        title: { en: 'Collapse waterbomb head triangle', 'zh-TW': '收合蛙頭三角基本型' },
        desc: { en: 'Push the left and right sides inward at the X intersection so the upper half collapses cleanly into a flat triangle.', 'zh-TW': '從兩側往 X 中心推進，讓上半部自然收合為雙層等腰三角形。' },
        svg: {
          paper: [
            { pts: [[34,100],[166,100],[166,166],[34,166]], side: 'front' },
            { pts: [[100,34],[166,100],[34,100]], side: 'mid' },
            { pts: [[100,34],[100,100],[34,100]], side: 'front' }
          ],
          lines: [{ x1: 100, y1: 34, x2: 100, y2: 166, type: 'C' }],
          arrows: [
            { d: 'M32,68 L74,78', kind: 'push' },
            { d: 'M168,68 L126,78', kind: 'push' }
          ]
        }
      },
      {
        title: { en: 'Fold front legs diagonally outward', 'zh-TW': '斜折出左右前腳' },
        desc: { en: 'Take the two front triangular corners and fold them upward and slightly outward to shape the front legs.', 'zh-TW': '將三角形表層的左右兩尖角往上並微微向外斜摺，成為靈巧的前腳。' },
        svg: {
          paper: [
            { pts: [[34,100],[166,100],[166,166],[34,166]], side: 'front' },
            { pts: [[100,34],[166,100],[34,100]], side: 'mid' },
            { pts: [[100,34],[66,100],[34,62]], side: 'active' },
            { pts: [[100,34],[134,100],[166,62]], side: 'active' }
          ],
          lines: [
            { x1: 100, y1: 34, x2: 66, y2: 100, type: 'V' },
            { x1: 100, y1: 34, x2: 134, y2: 100, type: 'V' }
          ],
          arrows: [
            { d: 'M52,96 L38,68', kind: 'valley' },
            { d: 'M148,96 L162,68', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold lower side edges inward', 'zh-TW': '收窄下半部青蛙身體' },
        desc: { en: 'Fold the left and right edges of the lower rectangle inward to meet the center line cleanly.', 'zh-TW': '將下半部矩形的左右外緣向中央垂直線對摺，讓蛙身比例緊實。' },
        svg: {
          paper: [
            { pts: [[34,100],[166,100],[166,166],[34,166]], side: 'front' },
            { pts: [[100,34],[144,100],[56,100]], side: 'front' },
            { pts: [[56,74],[30,62],[48,94]], side: 'mid' },
            { pts: [[144,74],[170,62],[152,94]], side: 'mid' }
          ],
          lines: [
            { x1: 66, y1: 100, x2: 66, y2: 166, type: 'V' },
            { x1: 134, y1: 100, x2: 134, y2: 166, type: 'V' }
          ],
          arrows: [
            { d: 'M42,134 L64,134', kind: 'valley' },
            { d: 'M158,134 L136,134', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold bottom half straight up', 'zh-TW': '下半部向上對摺' },
        desc: { en: 'Fold the bottom edge up so it meets the triangle base cleanly.', 'zh-TW': '將底部矩形下緣向上對摺，貼齊上方三角形底邊。' },
        svg: {
          paper: [
            { pts: [[100,34],[144,100],[56,100]], side: 'front' },
            { pts: [[56,74],[30,62],[48,94]], side: 'mid' },
            { pts: [[144,74],[170,62],[152,94]], side: 'mid' },
            { pts: [[66,100],[134,100],[134,166],[66,166]], side: 'front' }
          ],
          lines: [{ x1: 66, y1: 132, x2: 134, y2: 132, type: 'V' }],
          arrows: [{ d: 'M100,160 L100,114', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Create the accordion spring', 'zh-TW': '往回反摺出彈簧褶' },
        desc: { en: 'Fold that raised bottom section back down halfway in a crisp zig-zag pleat. This creates the frog’s jumping spring!', 'zh-TW': '把剛摺上來的下擺再向下對半反摺成 Z 字彈簧結構，這就是青蛙跳躍的動力來源！' },
        tip: { en: 'Press the spring crease tightly with your thumbnail for higher hops.', 'zh-TW': '用指腹或指甲把彈簧摺痕壓實，跳躍彈性會更好。' },
        svg: {
          paper: [
            { pts: [[100,34],[144,100],[56,100]], side: 'front' },
            { pts: [[56,74],[30,62],[48,94]], side: 'mid' },
            { pts: [[144,74],[170,62],[152,94]], side: 'mid' },
            { pts: [[66,100],[134,100],[134,132],[66,132]], side: 'dark' }
          ],
          lines: [{ x1: 66, y1: 116, x2: 134, y2: 116, type: 'M' }],
          arrows: [{ d: 'M100,104 L100,144', kind: 'mountain' }]
        }
      },
      {
        title: { en: 'Spread the hind feet', 'zh-TW': '微折出後腳掌角度' },
        desc: { en: 'Gently flare the two rear corners slightly outward underneath the body to stabilize landings.', 'zh-TW': '把後方兩角微微往外側斜撥，形成穩定的青蛙後腳。' },
        svg: {
          paper: [
            { pts: [[100,34],[144,100],[56,100]], side: 'front' },
            { pts: [[56,74],[28,60],[46,94]], side: 'mid' },
            { pts: [[144,74],[172,60],[154,94]], side: 'mid' },
            { pts: [[66,100],[134,100],[146,142],[54,142]], side: 'front' },
            { pts: [[66,118],[134,118],[146,142],[54,142]], side: 'dark' }
          ],
          lines: [
            { x1: 66, y1: 118, x2: 58, y2: 142, type: 'V' },
            { x1: 134, y1: 118, x2: 142, y2: 142, type: 'V' }
          ],
          arrows: [
            { d: 'M62,138 L44,148', kind: 'push' },
            { d: 'M138,138 L156,148', kind: 'push' }
          ]
        }
      },
      {
        title: { en: 'Flip & press the back to hop!', 'zh-TW': '翻回正面，輕壓蛙背起跳！' },
        desc: { en: 'Set the frog upright on a flat table. Press down gently on its lower back fold and slide your finger off to make it leap.', 'zh-TW': '翻回正面放在桌上，手指輕壓尾部彈簧處往後滑開，跳跳蛙就會彈起來！' },
        badge: 'flip',
        svg: {
          paper: [
            { pts: [[100,36],[142,84],[130,136],[70,136],[58,84]], side: 'front' },
            { pts: [[58,84],[30,62],[68,68]], side: 'mid' },
            { pts: [[142,84],[170,62],[132,68]], side: 'mid' },
            { pts: [[70,136],[46,154],[80,150]], side: 'dark' },
            { pts: [[130,136],[154,154],[120,150]], side: 'dark' },
            { pts: [[70,118],[130,118],[130,136],[70,136]], side: 'mid' }
          ],
          lines: [{ x1: 70, y1: 118, x2: 130, y2: 118, type: 'C' }],
          arrows: [{ d: 'M100,108 L100,134', kind: 'push' }]
        }
      }
    ]
  },

  // =========================================================================
  // 7. BUTTERFLY — 8 Steps, Animals (2 dots)
  // =========================================================================
  {
    id: 'butterfly',
    category: 'animals',
    difficulty: 2,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Butterfly', 'zh-TW': '蝴蝶', 'zh-CN': '蝴蝶', ja: '蝶', ko: '나비',
      es: 'Mariposa', pt: 'Borboleta', fr: 'Papillon', de: 'Schmetterling', it: 'Farfalla',
      ru: 'Бабочка', tr: 'Kelebek', ar: 'فراشة', hi: 'तितली', bn: 'প্রজাপতি',
      id: 'Kupu-kupu', vi: 'Bướm giấy', th: 'ผีเสื้อ'
    },
    timeMin: 5,
    icon: [
      { pts: [[50,50],[16,22],[22,60]], shade: 'front' },
      { pts: [[50,50],[84,22],[78,60]], shade: 'front' },
      { pts: [[50,54],[24,58],[34,82]], shade: 'mid' },
      { pts: [[50,54],[76,58],[66,82]], shade: 'mid' },
      { pts: [[50,40],[45,58],[55,58]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 50, y1: 0, x2: 50, y2: 100, type: 'V', step: 1, note: { en: 'Vertical center fold', 'zh-TW': '垂直中線谷線' } },
        { x1: 0, y1: 50, x2: 100, y2: 50, type: 'V', step: 1, note: { en: 'Horizontal center fold', 'zh-TW': '水平中線谷線' } },
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'M', step: 2, note: { en: 'Main diagonal mountain crease', 'zh-TW': '主對角線山線' } },
        { x1: 100, y1: 0, x2: 0, y2: 100, type: 'M', step: 2, note: { en: 'Cross diagonal mountain crease', 'zh-TW': '交叉對角線山線' } },
        { x1: 50, y1: 50, x2: 20, y2: 80, type: 'V', step: 4, note: { en: 'Left wing uplift crease', 'zh-TW': '左翅上摺谷線' } },
        { x1: 50, y1: 50, x2: 80, y2: 80, type: 'V', step: 4, note: { en: 'Right wing uplift crease', 'zh-TW': '右翅上摺谷線' } },
        { x1: 22, y1: 22, x2: 78, y2: 22, type: 'V', step: 6, note: { en: 'Back apex fold-down hinge', 'zh-TW': '背面頂角下摺線' } },
        { x1: 42, y1: 8, x2: 58, y2: 8, type: 'M', step: 7, note: { en: 'Locking tip fold', 'zh-TW': '頂端反扣鎖定線' } },
        { x1: 50, y1: 22, x2: 50, y2: 88, type: 'C', step: 8, note: { en: 'Center body crease', 'zh-TW': '蝶身立體中線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Fold midlines in half', 'zh-TW': '先摺十字中線' },
        desc: { en: 'Start color-side up. Fold the square in half horizontally and vertically, crease well, and unfold.', 'zh-TW': '色面朝上，將正方形左右對摺與上下對摺，壓實後展開成十字摺痕。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'front' }],
          lines: [
            { x1: 100, y1: 34, x2: 100, y2: 166, type: 'V' },
            { x1: 34, y1: 100, x2: 166, y2: 100, type: 'V' }
          ],
          arrows: [{ d: 'M146,100 C130,68 70,68 54,100', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Fold diagonals on the back', 'zh-TW': '翻面摺兩條對角線' },
        desc: { en: 'Flip to the white side. Fold both diagonals corner-to-corner, crease sharply, and unfold.', 'zh-TW': '翻至背面（白面），將兩組對角依序對摺壓實並展開，形成交叉山線。' },
        badge: 'flip',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' }],
          lines: [
            { x1: 34, y1: 34, x2: 166, y2: 166, type: 'V' },
            { x1: 166, y1: 34, x2: 34, y2: 166, type: 'V' },
            { x1: 100, y1: 34, x2: 100, y2: 166, type: 'C' },
            { x1: 34, y1: 100, x2: 166, y2: 100, type: 'C' }
          ],
          arrows: [{ d: 'M146,56 C126,112 108,128 56,144', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Collapse into a triangle base', 'zh-TW': '收合成雙三角基本形' },
        desc: { en: 'Push the left and right horizontal midpoints inward so the paper collapses naturally into a flat double-layered triangle.', 'zh-TW': '將左右兩側中線往內推，順著摺痕自然壓平為等腰雙層三角形（水炸彈基本形）。' },
        svg: {
          paper: [
            { pts: [[100,42],[168,154],[32,154]], side: 'front' },
            { pts: [[100,42],[152,154],[48,154]], side: 'mid' }
          ],
          lines: [{ x1: 100, y1: 42, x2: 100, y2: 154, type: 'C' }],
          arrows: [
            { d: 'M34,116 L68,116', kind: 'push' },
            { d: 'M166,116 L132,116', kind: 'push' }
          ]
        }
      },
      {
        title: { en: 'Fold front wing flaps up', 'zh-TW': '將正面左右底角向上摺' },
        desc: { en: 'Take only the top-layer left and right bottom corners and fold them up to meet the top apex.', 'zh-TW': '只拿表層的左右兩個底角，往頂角對齊向上摺起，形成上層翅膀輪廓。' },
        svg: {
          paper: [
            { pts: [[100,42],[168,154],[32,154]], side: 'front' },
            { pts: [[100,42],[100,154],[66,98]], side: 'mid' },
            { pts: [[100,42],[100,154],[134,98]], side: 'mid' }
          ],
          lines: [
            { x1: 100, y1: 154, x2: 66, y2: 98, type: 'V' },
            { x1: 100, y1: 154, x2: 134, y2: 98, type: 'V' }
          ],
          arrows: [
            { d: 'M46,144 C56,116 74,88 94,54', kind: 'valley' },
            { d: 'M154,144 C144,116 126,88 106,54', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Flip the triangle over', 'zh-TW': '整張翻到背面' },
        desc: { en: 'Turn the model over so the smooth triangular back faces you with the apex pointing up.', 'zh-TW': '將模型翻至背面，此時面對完整光滑的三角形，頂角朝上。' },
        badge: 'flip',
        svg: {
          paper: [{ pts: [[100,42],[168,154],[32,154]], side: 'front' }],
          lines: [{ x1: 100, y1: 42, x2: 100, y2: 154, type: 'C' }],
          arrows: [{ d: 'M62,102 C82,78 118,78 138,102', kind: 'flip' }]
        }
      },
      {
        title: { en: 'Fold top tip past the bottom edge', 'zh-TW': '頂角往下摺並稍微超出底邊' },
        desc: { en: 'Bring the top apex straight down so its tip extends slightly past the bottom edge; let the wings curve naturally without flattening them.', 'zh-TW': '將頂角往下摺，讓尖端稍微突出底邊約 1 公分；此時兩側翅膀會微翹，不要硬壓死。' },
        tip: { en: 'Letting the side wings curve gently gives the butterfly its graceful 3D posture.', 'zh-TW': '保留兩側翅膀的弧度，蝴蝶才會立體生動。' },
        svg: {
          paper: [
            { pts: [[50,94],[150,94],[168,154],[32,154]], side: 'front' },
            { pts: [[50,94],[150,94],[100,168]], side: 'mid' }
          ],
          lines: [{ x1: 50, y1: 94, x2: 150, y2: 94, type: 'V' }],
          arrows: [{ d: 'M100,52 L100,156', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Wrap the tip to lock the body', 'zh-TW': '反摺尖端鎖住蝶身' },
        desc: { en: 'Fold the protruding tip up and over the bottom edge onto the other side to lock the layers together.', 'zh-TW': '把突出的小尖端往上反扣包住底邊，就能牢牢固定整個蝶身結構。' },
        svg: {
          paper: [
            { pts: [[50,94],[150,94],[168,154],[32,154]], side: 'front' },
            { pts: [[88,154],[112,154],[100,140]], side: 'dark' }
          ],
          lines: [{ x1: 88, y1: 154, x2: 112, y2: 154, type: 'M' }],
          arrows: [{ d: 'M100,172 L100,144', kind: 'mountain' }]
        }
      },
      {
        title: { en: 'Crease the center & spread wings', 'zh-TW': '輕摺中線並展翅完成' },
        desc: { en: 'Flip to the front, gently fold in half along the vertical spine, and open the four wings symmetrically.', 'zh-TW': '翻回正面，沿中軸微微對摺壓出蝶身稜線，再輕輕展開四片翅膀就完成了！' },
        badge: 'inflate',
        svg: {
          paper: [
            { pts: [[100,98],[34,42],[44,120]], side: 'front' },
            { pts: [[100,98],[166,42],[156,120]], side: 'front' },
            { pts: [[100,104],[48,116],[66,162]], side: 'mid' },
            { pts: [[100,104],[152,116],[134,162]], side: 'mid' },
            { pts: [[100,82],[93,116],[107,116]], side: 'dark' }
          ],
          lines: [{ x1: 100, y1: 82, x2: 100, y2: 132, type: 'C' }],
          arrows: [
            { d: 'M84,90 L58,76', kind: 'push' },
            { d: 'M116,90 L142,76', kind: 'push' }
          ]
        }
      }
    ]
  },

  // =========================================================================
  // 8. LITTLE FOX — 6 Steps, Animals (1 dot)
  // =========================================================================
  {
    id: 'fox',
    category: 'animals',
    difficulty: 1,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Little Fox', 'zh-TW': '小狐狸', 'zh-CN': '小狐狸', ja: 'キツネ', ko: '여우',
      es: 'Zorro', pt: 'Raposa', fr: 'Renard', de: 'Fuchs', it: 'Volpe',
      ru: 'Лиса', tr: 'Tilki', ar: 'ثعلب', hi: 'लोमड़ी', bn: 'শিয়াল',
      id: 'Rubah', vi: 'Cáo giấy', th: 'สุนัขจิ้งจอก'
    },
    timeMin: 3,
    icon: [
      { pts: [[28,22],[44,44],[26,56]], shade: 'dark' },
      { pts: [[64,22],[48,44],[66,56]], shade: 'dark' },
      { pts: [[26,44],[66,44],[46,72]], shade: 'front' },
      { pts: [[46,72],[78,76],[66,44]], shade: 'mid' },
      { pts: [[66,76],[88,60],[78,80]], shade: 'front' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'V', step: 1, note: { en: 'Main diagonal fold', 'zh-TW': '主對角線谷線' } },
        { x1: 100, y1: 0, x2: 50, y2: 50, type: 'C', step: 2, note: { en: 'Center guide crease', 'zh-TW': '中心參考線' } },
        { x1: 50, y1: 50, x2: 100, y2: 50, type: 'V', step: 3, note: { en: 'Right corner up to apex', 'zh-TW': '右角上摺線' } },
        { x1: 50, y1: 50, x2: 50, y2: 100, type: 'V', step: 3, note: { en: 'Left corner up to apex', 'zh-TW': '左角上摺線' } },
        { x1: 0, y1: 100, x2: 100, y2: 0, type: 'M', step: 4, note: { en: 'Back spine mountain fold', 'zh-TW': '背脊對摺山線' } },
        { x1: 28, y1: 28, x2: 64, y2: 28, type: 'V', step: 5, note: { en: 'Face squash fold', 'zh-TW': '狐狸臉部壓平線' } },
        { x1: 72, y1: 72, x2: 100, y2: 72, type: 'V', step: 6, note: { en: 'Standing tail fold', 'zh-TW': '尾巴站立摺線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Fold diagonally into a triangle', 'zh-TW': '對角摺成大三角形' },
        desc: { en: 'Place the square color-side down and fold it in half diagonally so the long edge sits at the bottom.', 'zh-TW': '色面朝下，將正方形沿對角線對摺，形成底邊朝下的大三角形。' },
        svg: {
          paper: [
            { pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' },
            { pts: [[34,166],[166,166],[166,34]], side: 'active' }
          ],
          lines: [{ x1: 34, y1: 166, x2: 166, y2: 34, type: 'V' }],
          arrows: [{ d: 'M56,56 C96,90 116,110 144,144', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Mark the vertical center', 'zh-TW': '輕壓垂直中線' },
        desc: { en: 'Fold the triangle in half left-to-right to pinch a center guideline, then unfold.', 'zh-TW': '將三角形左右對摺壓出中線後展開，做為對齊基準。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[100,52],[172,150],[28,150]], side: 'front' }],
          lines: [{ x1: 100, y1: 52, x2: 100, y2: 150, type: 'V' }],
          arrows: [{ d: 'M150,132 C120,104 80,104 50,132', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Fold both outer corners up', 'zh-TW': '將左右底角往上對齊頂角' },
        desc: { en: 'Bring the left and right bottom corners up to meet the top apex, forming a neat square diamond.', 'zh-TW': '將左右兩個底角沿中線向上摺至頂角，紙面變成一個正菱形。' },
        svg: {
          paper: [
            { pts: [[100,52],[172,150],[28,150]], side: 'front' },
            { pts: [[100,52],[100,150],[64,101]], side: 'mid' },
            { pts: [[100,52],[100,150],[136,101]], side: 'mid' }
          ],
          lines: [
            { x1: 100, y1: 150, x2: 64, y2: 101, type: 'V' },
            { x1: 100, y1: 150, x2: 136, y2: 101, type: 'V' }
          ],
          arrows: [
            { d: 'M42,140 C58,108 76,84 94,60', kind: 'valley' },
            { d: 'M158,140 C142,108 124,84 106,60', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold in half backward', 'zh-TW': '沿中線向後對摺' },
        desc: { en: 'Mountain-fold the diamond in half away from you so all three pointed flaps sit together on the left side.', 'zh-TW': '沿垂直中線向後對摺（山線），讓三層尖角集中在左側、光滑折邊在右側。' },
        svg: {
          paper: [
            { pts: [[100,48],[148,100],[100,152],[52,100]], side: 'front' }
          ],
          lines: [{ x1: 100, y1: 48, x2: 100, y2: 152, type: 'M' }],
          arrows: [{ d: 'M136,100 C114,76 86,76 64,100', kind: 'mountain' }]
        }
      },
      {
        title: { en: 'Squash-fold the middle flap into the face', 'zh-TW': '拉開中層壓出狐狸臉與雙耳' },
        desc: { en: 'Rotate upright. Keep the outer two flaps as pointed ears, open the center flap, and press it flat downward to form the fox face.', 'zh-TW': '將三角形立起，外側兩片當尖耳朵，把中間那層往外撐開並向下壓平，狐狸臉立刻浮現！' },
        svg: {
          paper: [
            { pts: [[64,46],[104,152],[148,152]], side: 'mid' },
            { pts: [[56,42],[82,88],[58,98]], side: 'dark' },
            { pts: [[104,42],[84,88],[108,98]], side: 'dark' },
            { pts: [[58,82],[108,82],[83,128]], side: 'front' }
          ],
          lines: [{ x1: 58, y1: 82, x2: 108, y2: 82, type: 'V' }],
          arrows: [{ d: 'M83,60 L83,114', kind: 'push' }]
        }
      },
      {
        title: { en: 'Fold the tail forward to stand', 'zh-TW': '摺出蓬鬆尾巴並站立完成' },
        desc: { en: 'Fold the right-hand tail corner inward toward the front. Slightly open the base so your little fox stands up on its own.', 'zh-TW': '將右側尾端往前摺出角度，微張底部就能讓小狐狸穩穩站在桌上！' },
        badge: 'inflate',
        svg: {
          paper: [
            { pts: [[54,44],[80,88],[56,96]], side: 'dark' },
            { pts: [[104,44],[82,88],[106,96]], side: 'dark' },
            { pts: [[56,82],[106,82],[81,126]], side: 'front' },
            { pts: [[81,126],[146,144],[106,82]], side: 'mid' },
            { pts: [[124,144],[164,114],[146,148]], side: 'front' }
          ],
          lines: [{ x1: 124, y1: 144, x2: 146, y2: 144, type: 'V' }],
          arrows: [{ d: 'M158,136 L132,124', kind: 'valley' }]
        }
      }
    ]
  },

  // =========================================================================
  // 9. PENGUIN — 7 Steps, Animals (1 dot)
  // =========================================================================
  {
    id: 'penguin',
    category: 'animals',
    difficulty: 1,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Penguin', 'zh-TW': '企鵝', 'zh-CN': '企鹅', ja: 'ペンギン', ko: '펭귄',
      es: 'Pingüino', pt: 'Pinguim', fr: 'Pingouin', de: 'Pinguin', it: 'Pinguino',
      ru: 'Пингвин', tr: 'Penguen', ar: 'بطريق', hi: 'पेंगुइन', bn: 'পেঙ্গুইন',
      id: 'Penguin', vi: 'Chim cánh cụt', th: 'เพนกวิน'
    },
    timeMin: 3,
    icon: [
      { pts: [[50,18],[24,78],[76,78]], shade: 'front' },
      { pts: [[50,36],[34,78],[66,78]], shade: 'mid' },
      { pts: [[50,18],[64,26],[50,30]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'V', step: 1, note: { en: 'Main diagonal guide', 'zh-TW': '主對角線中軸' } },
        { x1: 30, y1: 100, x2: 100, y2: 30, type: 'V', step: 2, note: { en: 'White belly fold-up', 'zh-TW': '白色肚皮上摺線' } },
        { x1: 0, y1: 0, x2: 60, y2: 100, type: 'V', step: 4, note: { en: 'Left wing fold', 'zh-TW': '左翅內摺谷線' } },
        { x1: 0, y1: 0, x2: 100, y2: 60, type: 'V', step: 4, note: { en: 'Right wing fold', 'zh-TW': '右翅內摺谷線' } },
        { x1: 0, y1: 20, x2: 20, y2: 0, type: 'V', step: 5, note: { en: 'Head fold-down', 'zh-TW': '頭部下摺線' } },
        { x1: 0, y1: 11, x2: 11, y2: 0, type: 'M', step: 6, note: { en: 'Beak pleat line', 'zh-TW': '企鵝喙反摺線' } },
        { x1: 50, y1: 50, x2: 80, y2: 80, type: 'C', step: 7, note: { en: 'Standing posture crease', 'zh-TW': '站立微彎參考線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Fold a vertical diagonal crease', 'zh-TW': '先摺垂直對角中線' },
        desc: { en: 'Place the square like a diamond, color-side up. Fold left corner to right corner and unfold.', 'zh-TW': '色面朝上擺成菱形，左右對摺壓出垂直中線後展開。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[100,26],[174,100],[100,174],[26,100]], side: 'front' }],
          lines: [{ x1: 100, y1: 26, x2: 100, y2: 174, type: 'V' }],
          arrows: [{ d: 'M152,100 C124,78 76,78 48,100', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Fold bottom corner up for the belly', 'zh-TW': '底角上摺露出白肚皮' },
        desc: { en: 'Fold the bottom corner up slightly past the horizontal center so the white underside forms the penguin’s belly.', 'zh-TW': '將底角往上摺到略高於中心點，露出可愛的白色企鵝肚皮。' },
        svg: {
          paper: [
            { pts: [[100,26],[174,100],[130,144],[70,144],[26,100]], side: 'front' },
            { pts: [[70,144],[130,144],[100,90]], side: 'back' }
          ],
          lines: [{ x1: 70, y1: 144, x2: 130, y2: 144, type: 'V' }],
          arrows: [{ d: 'M100,168 L100,104', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Flip to the back', 'zh-TW': '翻到背面' },
        desc: { en: 'Turn the paper over from left to right while keeping the flat bottom edge down.', 'zh-TW': '左右翻面至背面，維持平底朝下。' },
        badge: 'flip',
        svg: {
          paper: [{ pts: [[100,26],[174,100],[130,144],[70,144],[26,100]], side: 'back' }],
          lines: [{ x1: 100, y1: 26, x2: 100, y2: 144, type: 'C' }],
          arrows: [{ d: 'M62,92 C86,70 114,70 138,92', kind: 'flip' }]
        }
      },
      {
        title: { en: 'Fold both sides inward for wings', 'zh-TW': '左右兩側斜摺成翅膀' },
        desc: { en: 'Fold the left and right corners diagonally inward from the top apex so they meet neatly along the lower body.', 'zh-TW': '以頂角為起點，將左右兩側往內斜摺，從正面看就會形成企鵝兩側的黑翅膀。' },
        svg: {
          paper: [
            { pts: [[100,26],[140,144],[60,144]], side: 'back' },
            { pts: [[100,26],[60,144],[88,122]], side: 'front' },
            { pts: [[100,26],[140,144],[112,122]], side: 'front' }
          ],
          lines: [
            { x1: 100, y1: 26, x2: 60, y2: 144, type: 'V' },
            { x1: 100, y1: 26, x2: 140, y2: 144, type: 'V' }
          ],
          arrows: [
            { d: 'M36,104 L80,104', kind: 'valley' },
            { d: 'M164,104 L120,104', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold the top tip down', 'zh-TW': '頂角向下摺出頭部' },
        desc: { en: 'Fold the sharp top point downward about one quarter of the height to shape the head.', 'zh-TW': '將頂部尖角向下摺約四分之一高度，做出圓潤的企鵝頭頂。' },
        svg: {
          paper: [
            { pts: [[84,60],[116,60],[140,144],[60,144]], side: 'back' },
            { pts: [[84,60],[116,60],[100,88]], side: 'front' }
          ],
          lines: [{ x1: 84, y1: 60, x2: 116, y2: 60, type: 'V' }],
          arrows: [{ d: 'M100,32 L100,78', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Pleat the beak upward', 'zh-TW': '尖端回摺成企鵝嘴' },
        desc: { en: 'Fold the tip back upward slightly so a small pointed beak peeks out on the front.', 'zh-TW': '把剛剛下摺的尖端稍微往回反摺一小段，正面就會露出小巧的企鵝嘴巴。' },
        svg: {
          paper: [
            { pts: [[84,60],[116,60],[140,144],[60,144]], side: 'back' },
            { pts: [[90,74],[110,74],[100,60]], side: 'dark' }
          ],
          lines: [{ x1: 90, y1: 74, x2: 110, y2: 74, type: 'M' }],
          arrows: [{ d: 'M100,86 L100,64', kind: 'mountain' }]
        }
      },
      {
        title: { en: 'Flip to front & stand upright', 'zh-TW': '翻回正面，站立完成！' },
        desc: { en: 'Flip to the front and gently angle the side wings backward so your penguin stands upright.', 'zh-TW': '翻回正面，把左右翅膀稍微往後彎折當支撐，小企鵝就能站起來了！' },
        badge: 'flip',
        svg: {
          paper: [
            { pts: [[84,54],[116,54],[144,154],[56,154]], side: 'front' },
            { pts: [[100,78],[128,154],[72,154]], side: 'back' },
            { pts: [[92,64],[108,64],[100,76]], side: 'dark' }
          ],
          lines: [{ x1: 100, y1: 78, x2: 100, y2: 154, type: 'C' }],
          arrows: [{ d: 'M70,126 L54,132', kind: 'push' }]
        }
      }
    ]
  },

  // =========================================================================
  // 10. WHALE — 7 Steps, Animals (1 dot)
  // =========================================================================
  {
    id: 'whale',
    category: 'animals',
    difficulty: 1,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Whale', 'zh-TW': '鯨魚', 'zh-CN': '鲸鱼', ja: 'クジラ', ko: '고래',
      es: 'Ballena', pt: 'Baleia', fr: 'Baleine', de: 'Wal', it: 'Balena',
      ru: 'Кит', tr: 'Balina', ar: 'حوت', hi: 'व्हेल', bn: 'তিমি',
      id: 'Paus', vi: 'Cá voi', th: 'วาฬ'
    },
    timeMin: 3,
    icon: [
      { pts: [[18,54],[36,36],[72,48],[64,74],[24,74]], shade: 'front' },
      { pts: [[64,74],[86,38],[76,68]], shade: 'mid' },
      { pts: [[24,74],[64,74],[52,64],[28,64]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'M', step: 1, note: { en: 'Main diagonal spine', 'zh-TW': '鯨背主對角線' } },
        { x1: 0, y1: 0, x2: 100, y2: 41.42, type: 'V', step: 2, note: { en: 'Upper kite fold', 'zh-TW': '上方風箏摺谷線' } },
        { x1: 0, y1: 0, x2: 41.42, y2: 100, type: 'V', step: 2, note: { en: 'Lower kite fold', 'zh-TW': '下方風箏摺谷線' } },
        { x1: 0, y1: 30, x2: 30, y2: 0, type: 'V', step: 3, note: { en: 'Blunt head nose fold', 'zh-TW': '圓潤鯨頭內摺線' } },
        { x1: 72, y1: 72, x2: 100, y2: 80, type: 'V', step: 5, note: { en: 'Upturned tail hinge', 'zh-TW': '尾鰭上翹谷線' } },
        { x1: 82, y1: 82, x2: 100, y2: 90, type: 'M', step: 6, note: { en: 'Tail fin tip crease', 'zh-TW': '尾鰭分叉山線' } },
        { x1: 24, y1: 24, x2: 72, y2: 72, type: 'C', step: 7, note: { en: 'Body contour line', 'zh-TW': '鯨身立體線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Fold diagonal & unfold', 'zh-TW': '先摺對角線並展開' },
        desc: { en: 'Place color-side down like a diamond. Fold horizontally from top to bottom corner, crease well, and unfold.', 'zh-TW': '色面朝下擺成菱形，上下對摺壓出水平對角線後展開。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[26,100],[100,26],[174,100],[100,174]], side: 'back' }],
          lines: [{ x1: 26, y1: 100, x2: 174, y2: 100, type: 'V' }],
          arrows: [{ d: 'M100,48 C78,76 78,124 100,152', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Kite-fold the right edges to center', 'zh-TW': '右側雙邊向中線風箏摺' },
        desc: { en: 'Fold the top-right and bottom-right edges inward to align cleanly along the horizontal centerline.', 'zh-TW': '將右上邊與右下邊往水平中線對齊摺入，形成風箏基本形。' },
        svg: {
          paper: [
            { pts: [[26,100],[100,26],[174,100],[100,174]], side: 'back' },
            { pts: [[174,100],[100,100],[70,56]], side: 'front' },
            { pts: [[174,100],[100,100],[70,144]], side: 'front' }
          ],
          lines: [
            { x1: 174, y1: 100, x2: 70, y2: 56, type: 'V' },
            { x1: 174, y1: 100, x2: 70, y2: 144, type: 'V' }
          ],
          arrows: [
            { d: 'M116,46 L116,88', kind: 'valley' },
            { d: 'M116,154 L116,112', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold the blunt head corner inward', 'zh-TW': '將左側大角內摺做鯨頭' },
        desc: { en: 'Fold the left pointed corner inward so it touches the inner corners of the kite flaps, rounding the whale’s head.', 'zh-TW': '把左側尖角往內摺至風箏尖端交界處，做出圓鈍的鯨魚頭部。' },
        svg: {
          paper: [
            { pts: [[56,70],[174,100],[56,130]], side: 'front' },
            { pts: [[56,70],[56,130],[88,100]], side: 'mid' }
          ],
          lines: [{ x1: 56, y1: 70, x2: 56, y2: 130, type: 'V' }],
          arrows: [{ d: 'M30,100 L82,100', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Fold in half away from you', 'zh-TW': '沿中線向後對摺' },
        desc: { en: 'Mountain-fold the entire whale in half along the horizontal centerline so the colored side shows outside.', 'zh-TW': '沿水平中線向後對摺（山線），讓色面完整包在外側。' },
        svg: {
          paper: [
            { pts: [[56,70],[174,100],[56,130]], side: 'front' }
          ],
          lines: [{ x1: 56, y1: 100, x2: 174, y2: 100, type: 'M' }],
          arrows: [{ d: 'M106,132 C124,112 124,88 106,68', kind: 'mountain' }]
        }
      },
      {
        title: { en: 'Fold the narrow tail upward', 'zh-TW': '將細長尾部向上摺起' },
        desc: { en: 'Fold the sharp right tail tip diagonally upward to form the whale’s lifting fluke.', 'zh-TW': '將右側細長的尾端斜斜向上摺起，做出上揚的鯨尾。' },
        svg: {
          paper: [
            { pts: [[48,88],[156,118],[144,136],[54,136],[42,110]], side: 'front' },
            { pts: [[144,136],[172,72],[156,118]], side: 'mid' }
          ],
          lines: [{ x1: 144, y1: 136, x2: 156, y2: 118, type: 'V' }],
          arrows: [{ d: 'M172,130 C174,108 172,90 166,76', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Spread the tail fin', 'zh-TW': '微調尾鰭角度' },
        desc: { en: 'Slightly separate the two layers of the tail tip or reverse-fold the tip to create a lively forked fluke.', 'zh-TW': '將尾端兩層微微拉開或輕微內翻，做出生動的雙瓣尾鰭。' },
        svg: {
          paper: [
            { pts: [[48,88],[146,114],[138,136],[54,136],[42,110]], side: 'front' },
            { pts: [[138,136],[168,72],[146,114]], side: 'mid' },
            { pts: [[146,114],[178,86],[154,126]], side: 'dark' }
          ],
          lines: [{ x1: 152, y1: 104, x2: 172, y2: 80, type: 'M' }],
          arrows: [{ d: 'M158,92 L176,78', kind: 'push' }]
        }
      },
      {
        title: { en: 'Finished whale!', 'zh-TW': '可愛鯨魚完成！' },
        desc: { en: 'Gently round the flat belly underneath so the whale rests steadily on a desk or shelf.', 'zh-TW': '輕輕把鯨魚腹部微張，即可平穩擺在書桌上！' },
        badge: 'inflate',
        svg: {
          paper: [
            { pts: [[40,104],[62,76],[142,104],[134,138],[50,138]], side: 'front' },
            { pts: [[134,138],[168,70],[146,114]], side: 'mid' },
            { pts: [[146,114],[176,88],[150,126]], side: 'dark' }
          ],
          lines: [{ x1: 50, y1: 130, x2: 134, y2: 130, type: 'C' }],
          arrows: []
        }
      }
    ]
  },

  // =========================================================================
  // 11. PAPER HEART — 7 Steps, Flowers & Decor (1 dot)
  // =========================================================================
  {
    id: 'heart',
    category: 'decor',
    difficulty: 1,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Paper Heart', 'zh-TW': '摺紙愛心', 'zh-CN': '折纸爱心', ja: 'ハート', ko: '하트',
      es: 'Corazón', pt: 'Coração', fr: 'Cœur', de: 'Herz', it: 'Cuore',
      ru: 'Сердце', tr: 'Kalp', ar: 'قلب', hi: 'दिल', bn: 'হৃদয়',
      id: 'Hati', vi: 'Trái tim', th: 'หัวใจ'
    },
    timeMin: 3,
    icon: [
      { pts: [[50,82],[18,46],[28,24],[44,24],[50,36],[56,24],[72,24],[82,46]], shade: 'front' },
      { pts: [[50,36],[50,82],[82,46],[72,24],[56,24]], shade: 'mid' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'V', step: 1, note: { en: 'Main diagonal guide', 'zh-TW': '主對角線谷線' } },
        { x1: 100, y1: 0, x2: 0, y2: 100, type: 'V', step: 1, note: { en: 'Cross diagonal guide', 'zh-TW': '交叉對角線谷線' } },
        { x1: 0, y1: 50, x2: 50, y2: 0, type: 'V', step: 2, note: { en: 'Top corner to center', 'zh-TW': '頂角摺向中心線' } },
        { x1: 25, y1: 100, x2: 100, y2: 25, type: 'V', step: 3, note: { en: 'Bottom corner to top edge', 'zh-TW': '底角上摺至頂邊' } },
        { x1: 50, y1: 50, x2: 50, y2: 100, type: 'V', step: 4, note: { en: 'Left lobe fold-up', 'zh-TW': '左心瓣上摺線' } },
        { x1: 50, y1: 50, x2: 100, y2: 50, type: 'V', step: 4, note: { en: 'Right lobe fold-up', 'zh-TW': '右心瓣上摺線' } },
        { x1: 25, y1: 75, x2: 0, y2: 75, type: 'M', step: 6, note: { en: 'Left top rounding fold', 'zh-TW': '左上角修圓山線' } },
        { x1: 75, y1: 25, x2: 75, y2: 0, type: 'M', step: 6, note: { en: 'Right top rounding fold', 'zh-TW': '右上角修圓山線' } },
        { x1: 18, y1: 50, x2: 0, y2: 68, type: 'M', step: 6, note: { en: 'Left side rounding fold', 'zh-TW': '左側修圓山線' } },
        { x1: 50, y1: 18, x2: 68, y2: 0, type: 'M', step: 6, note: { en: 'Right side rounding fold', 'zh-TW': '右側修圓山線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Crease both diagonals', 'zh-TW': '先摺出兩條對角線' },
        desc: { en: 'Place color-side down like a diamond. Fold top to bottom and left to right, crease well, and unfold.', 'zh-TW': '色面朝下擺成菱形，上下對摺與左右對摺後展開，找出正中心點。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[100,26],[174,100],[100,174],[26,100]], side: 'back' }],
          lines: [
            { x1: 100, y1: 26, x2: 100, y2: 174, type: 'V' },
            { x1: 26, y1: 100, x2: 174, y2: 100, type: 'V' }
          ],
          arrows: [{ d: 'M100,44 C76,76 76,124 100,156', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Fold top corner to center', 'zh-TW': '頂角往下對齊中心點' },
        desc: { en: 'Bring the top corner down so its tip touches the exact center cross.', 'zh-TW': '將頂角向下摺，尖端精準對齊中心十字交叉點。' },
        svg: {
          paper: [
            { pts: [[63,63],[137,63],[174,100],[100,174],[26,100]], side: 'back' },
            { pts: [[63,63],[137,63],[100,100]], side: 'front' }
          ],
          lines: [{ x1: 63, y1: 63, x2: 137, y2: 63, type: 'V' }],
          arrows: [{ d: 'M100,32 L100,92', kind: 'valley' }],
          dots: [[100,100]]
        }
      },
      {
        title: { en: 'Fold bottom corner to the top edge', 'zh-TW': '底角一路上摺至頂邊' },
        desc: { en: 'Lift the bottom corner all the way up to touch the center of the top horizontal edge.', 'zh-TW': '將底角大幅向上摺起，尖端對齊上方平邊的中點。' },
        svg: {
          paper: [
            { pts: [[63,63],[137,63],[174,100],[155,119],[45,119],[26,100]], side: 'back' },
            { pts: [[45,119],[155,119],[100,63]], side: 'front' }
          ],
          lines: [{ x1: 45, y1: 119, x2: 155, y2: 119, type: 'V' }],
          arrows: [{ d: 'M100,168 L100,72', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Fold both lower edges up to center', 'zh-TW': '左右下邊向上對齊垂直中線' },
        desc: { en: 'Fold the left and right lower flaps upward so their inner edges meet cleanly along the vertical centerline.', 'zh-TW': '將左右兩側沿底部折起，使內側邊緣貼齊垂直中線，立刻形成愛心的兩瓣。' },
        svg: {
          paper: [
            { pts: [[100,152],[46,98],[46,66],[100,66],[154,66],[154,98]], side: 'front' },
            { pts: [[100,152],[100,78],[46,66],[46,98]], side: 'mid' },
            { pts: [[100,152],[100,78],[154,66],[154,98]], side: 'mid' }
          ],
          lines: [
            { x1: 100, y1: 152, x2: 46, y2: 98, type: 'V' },
            { x1: 100, y1: 152, x2: 154, y2: 98, type: 'V' }
          ],
          arrows: [
            { d: 'M36,110 C50,92 66,80 92,76', kind: 'valley' },
            { d: 'M164,110 C150,92 134,80 108,76', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Flip to the back', 'zh-TW': '翻到背面修角' },
        desc: { en: 'Turn the heart over so you can neatly tuck away the sharp corners.', 'zh-TW': '翻到背面，準備把愛心外圍四個尖角修圓。' },
        badge: 'flip',
        svg: {
          paper: [{ pts: [[100,154],[44,98],[44,64],[86,64],[100,78],[114,64],[156,64],[156,98]], side: 'front' }],
          lines: [{ x1: 100, y1: 78, x2: 100, y2: 154, type: 'C' }],
          arrows: [{ d: 'M66,104 C88,82 112,82 134,104', kind: 'flip' }]
        }
      },
      {
        title: { en: 'Tuck the top and side tips', 'zh-TW': '將頂端與兩側尖角向內微摺' },
        desc: { en: 'Fold the two top points and the two outer side corners slightly inward to give the heart smooth, rounded curves.', 'zh-TW': '把上方兩個尖角與左右兩側尖角各往內摺一點點，愛心外框立刻變得柔和圓潤。' },
        svg: {
          paper: [
            { pts: [[100,154],[52,102],[52,72],[64,62],[84,62],[100,78],[116,62],[136,62],[148,72],[148,102]], side: 'front' },
            { pts: [[64,62],[84,62],[74,74]], side: 'back' },
            { pts: [[116,62],[136,62],[126,74]], side: 'back' }
          ],
          lines: [
            { x1: 64, y1: 62, x2: 84, y2: 62, type: 'V' },
            { x1: 116, y1: 62, x2: 136, y2: 62, type: 'V' },
            { x1: 52, y1: 72, x2: 52, y2: 102, type: 'V' },
            { x1: 148, y1: 72, x2: 148, y2: 102, type: 'V' }
          ],
          arrows: [
            { d: 'M74,52 L74,72', kind: 'valley' },
            { d: 'M126,52 L126,72', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Flip to reveal your heart!', 'zh-TW': '翻回正面，摺紙愛心完成！' },
        desc: { en: 'Turn it back over. Your clean, symmetrical origami heart is ready to decorate cards or gifts.', 'zh-TW': '翻回正面，飽滿對稱的經典摺紙愛心就完成了，超適合夾卡片或當小禮物！' },
        badge: 'flip',
        svg: {
          paper: [
            { pts: [[100,156],[46,100],[56,64],[82,62],[100,82],[118,62],[144,64],[154,100]], side: 'front' },
            { pts: [[100,82],[100,156],[154,100],[144,64],[118,62]], side: 'mid' }
          ],
          lines: [{ x1: 100, y1: 82, x2: 100, y2: 156, type: 'C' }],
          arrows: []
        }
      }
    ]
  },

  // =========================================================================
  // 12. TULIP — 6 Steps, Flowers & Decor (1 dot)
  // =========================================================================
  {
    id: 'tulip',
    category: 'decor',
    difficulty: 1,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Tulip', 'zh-TW': '鬱金香', 'zh-CN': '郁金香', ja: 'チューリップ', ko: '튤립',
      es: 'Tulipán', pt: 'Tulipa', fr: 'Tulipe', de: 'Tulpe', it: 'Tulipano',
      ru: 'Тюльпан', tr: 'Lale', ar: 'توليب', hi: 'ट्यूलिप', bn: 'টিউলিপ',
      id: 'Tulip', vi: 'Hoa tulip', th: 'ดอกทิวลิป'
    },
    timeMin: 2,
    icon: [
      { pts: [[50,22],[28,58],[50,78],[72,58]], shade: 'mid' },
      { pts: [[20,30],[48,78],[28,74]], shade: 'front' },
      { pts: [[80,30],[52,78],[72,74]], shade: 'front' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'V', step: 1, note: { en: 'Main diagonal base', 'zh-TW': '主對角線谷線' } },
        { x1: 100, y1: 0, x2: 50, y2: 50, type: 'C', step: 2, note: { en: 'Center guide pinch', 'zh-TW': '中心參考摺痕' } },
        { x1: 50, y1: 50, x2: 100, y2: 32, type: 'V', step: 3, note: { en: 'Right petal fold-up', 'zh-TW': '右花瓣上摺線' } },
        { x1: 50, y1: 50, x2: 32, y2: 100, type: 'V', step: 4, note: { en: 'Left petal fold-up', 'zh-TW': '左花瓣上摺線' } },
        { x1: 38, y1: 62, x2: 62, y2: 38, type: 'M', step: 6, note: { en: 'Bottom cup rounding fold', 'zh-TW': '花托底部修圓線' } },
        { x1: 0, y1: 86, x2: 14, y2: 100, type: 'M', step: 6, note: { en: 'Left outer rim tuck', 'zh-TW': '左側花瓣微收線' } },
        { x1: 86, y1: 0, x2: 100, y2: 14, type: 'M', step: 6, note: { en: 'Right outer rim tuck', 'zh-TW': '右側花瓣微收線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Fold into a triangle', 'zh-TW': '對角摺成三角形' },
        desc: { en: 'Start color-side down and fold the square diagonally in half with the long folded edge at the bottom.', 'zh-TW': '色面朝下，沿對角線對摺成底邊朝下的大三角形。' },
        svg: {
          paper: [
            { pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' },
            { pts: [[34,166],[166,166],[166,34]], side: 'active' }
          ],
          lines: [{ x1: 34, y1: 166, x2: 166, y2: 34, type: 'V' }],
          arrows: [{ d: 'M56,56 C96,90 116,110 144,144', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Pinch the bottom midpoint', 'zh-TW': '輕壓底邊中點' },
        desc: { en: 'Fold the triangle in half left-to-right just to mark the center crease, then unfold.', 'zh-TW': '將三角形左右輕輕對摺做出中點記號後展開。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[100,48],[174,152],[26,152]], side: 'front' }],
          lines: [{ x1: 100, y1: 48, x2: 100, y2: 152, type: 'V' }],
          arrows: [{ d: 'M152,132 C122,106 78,106 48,132', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Fold right petal upward', 'zh-TW': '向右上方斜摺出右花瓣' },
        desc: { en: 'Starting just to the right of center, fold the right corner diagonally upward so it angles slightly outward.', 'zh-TW': '從中心略偏右處起摺，把右角斜斜往上摺，讓花瓣微張開更有朝氣。' },
        svg: {
          paper: [
            { pts: [[100,48],[174,152],[26,152]], side: 'front' },
            { pts: [[104,152],[152,62],[138,140]], side: 'mid' }
          ],
          lines: [{ x1: 104, y1: 152, x2: 138, y2: 104, type: 'V' }],
          arrows: [{ d: 'M162,140 C156,110 152,90 148,70', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Fold left petal symmetrically', 'zh-TW': '對稱摺出左花瓣' },
        desc: { en: 'Fold the left corner upward at the same outward angle to balance both outer petals around the center bud.', 'zh-TW': '以相同角度將左角往上斜摺，三片鬱金香花瓣就會對稱盛開。' },
        svg: {
          paper: [
            { pts: [[100,48],[144,142],[56,142]], side: 'mid' },
            { pts: [[96,152],[48,62],[62,140]], side: 'front' },
            { pts: [[104,152],[152,62],[138,140]], side: 'front' }
          ],
          lines: [{ x1: 96, y1: 152, x2: 62, y2: 104, type: 'V' }],
          arrows: [{ d: 'M38,140 C44,110 48,90 52,70', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Flip to the back', 'zh-TW': '翻到背面' },
        desc: { en: 'Turn the tulip bloom over so we can gently round its base.', 'zh-TW': '翻至背面，準備把花朵底部與兩側修圓。' },
        badge: 'flip',
        svg: {
          paper: [{ pts: [[100,48],[152,62],[140,144],[100,154],[60,144],[48,62]], side: 'front' }],
          lines: [{ x1: 100, y1: 48, x2: 100, y2: 154, type: 'C' }],
          arrows: [{ d: 'M64,104 C88,82 112,82 136,104', kind: 'flip' }]
        }
      },
      {
        title: { en: 'Tuck bottom & side corners, then flip!', 'zh-TW': '微收底角與兩側，鬱金香完成！' },
        desc: { en: 'Fold the tiny side corners and the bottom tip slightly inward, then flip to the front to enjoy your tulip.', 'zh-TW': '將左右邊角與底尖微微向內摺，翻回正面就是一朵立體優雅的鬱金香！' },
        svg: {
          paper: [
            { pts: [[100,48],[132,126],[100,148],[68,126]], side: 'mid' },
            { pts: [[48,62],[98,148],[64,142]], side: 'front' },
            { pts: [[152,62],[102,148],[136,142]], side: 'front' }
          ],
          lines: [{ x1: 82, y1: 146, x2: 118, y2: 146, type: 'M' }],
          arrows: [{ d: 'M100,158 L100,140', kind: 'mountain' }]
        }
      }
    ]
  },

  // =========================================================================
  // 13. TRADITIONAL LILY — 11 Steps, Flowers & Decor (3 dots)
  // =========================================================================
  {
    id: 'lily',
    category: 'decor',
    difficulty: 3,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Traditional Lily', 'zh-TW': '傳統百合', 'zh-CN': '传统百合', ja: 'あやめ・ユリ', ko: '백합',
      es: 'Lirio', pt: 'Lírio', fr: 'Lys', de: 'Lilie', it: 'Giglio',
      ru: 'Лилия', tr: 'Zambak', ar: 'زنبقة', hi: 'लिली', bn: 'লিলি',
      id: 'Bunga Lili', vi: 'Hoa bách hợp', th: 'ดอกลิลลี่'
    },
    timeMin: 9,
    icon: [
      { pts: [[50,48],[16,24],[40,56]], shade: 'front' },
      { pts: [[50,48],[84,24],[60,56]], shade: 'front' },
      { pts: [[50,48],[36,14],[64,14]], shade: 'mid' },
      { pts: [[40,56],[60,56],[50,86]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'V', step: 1, note: { en: 'Main diagonal valley crease', 'zh-TW': '主對角線谷線' } },
        { x1: 100, y1: 0, x2: 0, y2: 100, type: 'V', step: 1, note: { en: 'Cross diagonal valley crease', 'zh-TW': '交叉對角線谷線' } },
        { x1: 50, y1: 0, x2: 50, y2: 100, type: 'M', step: 2, note: { en: 'Vertical center mountain', 'zh-TW': '垂直中線山線' } },
        { x1: 0, y1: 50, x2: 100, y2: 50, type: 'M', step: 2, note: { en: 'Horizontal center mountain', 'zh-TW': '水平中線山線' } },
        { x1: 0, y1: 0, x2: 50, y2: K, type: 'V', step: 4, note: { en: 'Squash kite crease (22.5°)', 'zh-TW': '壓平展開摺痕 (22.5°)' } },
        { x1: 0, y1: 0, x2: K, y2: 50, type: 'V', step: 4, note: { en: 'Squash kite crease (22.5°)', 'zh-TW': '壓平展開摺痕 (22.5°)' } },
        { x1: 100, y1: 100, x2: 50, y2: K2, type: 'V', step: 4, note: { en: 'Opposite squash kite crease', 'zh-TW': '對側壓平展開摺痕' } },
        { x1: 100, y1: 100, x2: K2, y2: 50, type: 'V', step: 4, note: { en: 'Opposite squash kite crease', 'zh-TW': '對側壓平展開摺痕' } },
        { x1: 100, y1: 0, x2: 50, y2: K, type: 'V', step: 5, note: { en: 'Petal pre-crease', 'zh-TW': '花瓣預摺線' } },
        { x1: 100, y1: 0, x2: K2, y2: 50, type: 'V', step: 5, note: { en: 'Petal pre-crease', 'zh-TW': '花瓣預摺線' } },
        { x1: 0, y1: 100, x2: 50, y2: K2, type: 'V', step: 5, note: { en: 'Petal pre-crease', 'zh-TW': '花瓣預摺線' } },
        { x1: 0, y1: 100, x2: K, y2: 50, type: 'V', step: 5, note: { en: 'Petal pre-crease', 'zh-TW': '花瓣預摺線' } },
        { x1: 50, y1: K, x2: K, y2: 50, type: 'M', step: 6, note: { en: 'Central petal hinge', 'zh-TW': '花瓣翻折樞紐線' } },
        { x1: K, y1: 50, x2: 50, y2: K2, type: 'M', step: 6, note: { en: 'Central petal hinge', 'zh-TW': '花瓣翻折樞紐線' } },
        { x1: 50, y1: K2, x2: K2, y2: 50, type: 'M', step: 6, note: { en: 'Central petal hinge', 'zh-TW': '花瓣翻折樞紐線' } },
        { x1: K2, y1: 50, x2: 50, y2: K, type: 'M', step: 6, note: { en: 'Central petal hinge', 'zh-TW': '花瓣翻折樞紐線' } },
        { x1: 0, y1: 0, x2: SX, y2: SY, type: 'V', step: 9, note: { en: 'Stem narrowing crease', 'zh-TW': '花萼收窄谷線' } },
        { x1: 0, y1: 0, x2: SY, y2: SX, type: 'V', step: 9, note: { en: 'Stem narrowing crease', 'zh-TW': '花萼收窄谷線' } },
        { x1: 100, y1: 100, x2: BX, y2: BY, type: 'V', step: 9, note: { en: 'Stem narrowing crease', 'zh-TW': '花萼收窄谷線' } },
        { x1: 100, y1: 100, x2: BY, y2: BX, type: 'V', step: 9, note: { en: 'Stem narrowing crease', 'zh-TW': '花萼收窄谷線' } },
        { x1: 22, y1: 40, x2: 40, y2: 22, type: 'M', step: 10, note: { en: 'Petal outward curl', 'zh-TW': '花瓣外捲曲線' } },
        { x1: 60, y1: 78, x2: 78, y2: 60, type: 'M', step: 10, note: { en: 'Petal outward curl', 'zh-TW': '花瓣外捲曲線' } },
        { x1: 50, y1: K, x2: 100, y2: 50, type: 'C', step: 11, note: { en: 'Petal spread guide', 'zh-TW': '花朵展開參考線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Crease both diagonals', 'zh-TW': '先摺兩條對角線' },
        desc: { en: 'Start color-side down. Fold both diagonals corner-to-corner, crease sharply, and unfold.', 'zh-TW': '色面朝下，將兩條對角線對摺壓實並展開，留下清晰的 X 摺痕。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' }],
          lines: [
            { x1: 34, y1: 34, x2: 166, y2: 166, type: 'V' },
            { x1: 166, y1: 34, x2: 34, y2: 166, type: 'V' }
          ],
          arrows: [{ d: 'M144,56 C126,108 108,126 56,144', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Flip & crease horizontal and vertical', 'zh-TW': '翻面摺十字中線' },
        desc: { en: 'Flip color-side up. Fold in half horizontally and vertically, crease firmly, and unfold.', 'zh-TW': '翻至色面朝上，水平與垂直各對摺一次並展開。' },
        badge: 'flip',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'front' }],
          lines: [
            { x1: 100, y1: 34, x2: 100, y2: 166, type: 'V' },
            { x1: 34, y1: 100, x2: 166, y2: 100, type: 'V' },
            { x1: 34, y1: 34, x2: 166, y2: 166, type: 'C' },
            { x1: 166, y1: 34, x2: 34, y2: 166, type: 'C' }
          ],
          arrows: [{ d: 'M146,100 C124,72 76,72 54,100', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Collapse into a Square Base', 'zh-TW': '收合成正方形基本形' },
        desc: { en: 'Bring all four corners together at the bottom so the paper collapses into a small diamond with open flaps at the bottom.', 'zh-TW': '順著摺痕將四角收攏於下方，壓平為開口朝下的小菱形（正方形基本形）。' },
        svg: {
          paper: [
            { pts: [[100,32],[168,100],[100,168],[32,100]], side: 'front' },
            { pts: [[100,32],[156,100],[100,168],[44,100]], side: 'mid' }
          ],
          lines: [{ x1: 100, y1: 32, x2: 100, y2: 168, type: 'C' }],
          arrows: [
            { d: 'M36,100 L72,100', kind: 'push' },
            { d: 'M164,100 L128,100', kind: 'push' }
          ]
        }
      },
      {
        title: { en: 'Squash-fold one flap flat', 'zh-TW': '撐開第一片翼角並壓平' },
        desc: { en: 'Lift the right flap to stand upright, open its pocket along the spine, and squash it flat into a symmetric kite.', 'zh-TW': '將右側翼片立起，撐開內部口袋並沿中線均勻壓平為對稱風箏形。' },
        svg: {
          paper: [
            { pts: [[100,32],[168,100],[100,168],[32,100]], side: 'front' },
            { pts: [[100,32],[132,100],[100,168],[68,100]], side: 'back' }
          ],
          lines: [
            { x1: 100, y1: 32, x2: 100, y2: 168, type: 'V' },
            { x1: 68, y1: 100, x2: 132, y2: 100, type: 'C' }
          ],
          arrows: [{ d: 'M152,100 L108,100', kind: 'push' }]
        }
      },
      {
        title: { en: 'Pre-crease lower edges to center', 'zh-TW': '下兩邊向中線預摺' },
        desc: { en: 'On the squashed kite face, fold both lower outer edges to meet the vertical centerline, crease sharply, then unfold.', 'zh-TW': '在壓平的風箏面上，將左右下斜邊向中線對齊摺實再展開，為花瓣摺打底。' },
        badge: 'unfold',
        svg: {
          paper: [
            { pts: [[100,32],[144,100],[100,168],[56,100]], side: 'back' },
            { pts: [[100,32],[132,100],[100,168],[68,100]], side: 'front' }
          ],
          lines: [
            { x1: 100, y1: 168, x2: 78, y2: 96, type: 'V' },
            { x1: 100, y1: 168, x2: 122, y2: 96, type: 'V' }
          ],
          arrows: [
            { d: 'M62,126 L92,126', kind: 'unfold' },
            { d: 'M138,126 L108,126', kind: 'unfold' }
          ]
        }
      },
      {
        title: { en: 'Petal-fold upward', 'zh-TW': '向上翻折成花瓣菱形' },
        desc: { en: 'Lift the bottom point upward while guiding the two sides inward along the creases you just made, flattening into a tall diamond.', 'zh-TW': '拉起底角往上翻，順勢把兩側沿剛才的摺痕往內收攏壓平為細長菱形（花瓣摺）。' },
        badge: 'petal',
        svg: {
          paper: [
            { pts: [[100,26],[140,100],[100,168],[60,100]], side: 'front' },
            { pts: [[100,26],[124,100],[100,152],[76,100]], side: 'mid' }
          ],
          lines: [{ x1: 76, y1: 100, x2: 124, y2: 100, type: 'M' }],
          arrows: [{ d: 'M100,162 L100,40', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Repeat squash & petal fold on all 4 sides', 'zh-TW': '四面重複壓平與花瓣摺' },
        desc: { en: 'Turn the model and repeat Steps 4–6 on the remaining three flaps to complete the traditional Frog Base.', 'zh-TW': '翻動頁面，對其餘三片重複第 4～6 步，完成傳統「青蛙基本形」。' },
        tip: { en: 'You now have four identical smooth diamond faces and four split points.', 'zh-TW': '完成後四個面都會是對稱光滑的菱形。' },
        svg: {
          paper: [
            { pts: [[100,28],[136,100],[100,170],[64,100]], side: 'front' },
            { pts: [[100,28],[122,100],[100,170],[78,100]], side: 'mid' }
          ],
          lines: [{ x1: 100, y1: 28, x2: 100, y2: 170, type: 'C' }],
          arrows: [{ d: 'M62,74 C88,54 112,54 138,74', kind: 'flip' }]
        }
      },
      {
        title: { en: 'Fold the 4 small upper flaps down', 'zh-TW': '將四片上方小三角往下摺' },
        desc: { en: 'Fold the small top triangular tab downward on each of the four sides so all four smooth faces align cleanly.', 'zh-TW': '把四個面上方突出的小三角瓣分別向下翻摺整理好。' },
        svg: {
          paper: [
            { pts: [[100,28],[136,100],[100,170],[64,100]], side: 'front' },
            { pts: [[84,68],[116,68],[100,98]], side: 'dark' }
          ],
          lines: [{ x1: 84, y1: 68, x2: 116, y2: 68, type: 'V' }],
          arrows: [{ d: 'M100,38 L100,92', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Narrow the flower stem on all 4 sides', 'zh-TW': '四面收窄花托與花萼' },
        desc: { en: 'Turn the model so the smooth closed faces show. Fold the lower left and right edges to the centerline on all four sides.', 'zh-TW': '翻到四個光滑面，將下方左右斜邊向垂直中線摺入收窄，四面皆重複此步驟。' },
        svg: {
          paper: [
            { pts: [[100,30],[136,100],[100,172],[64,100]], side: 'front' },
            { pts: [[100,172],[82,100],[100,82],[118,100]], side: 'mid' }
          ],
          lines: [
            { x1: 100, y1: 172, x2: 82, y2: 100, type: 'V' },
            { x1: 100, y1: 172, x2: 118, y2: 100, type: 'V' }
          ],
          arrows: [
            { d: 'M66,118 L92,118', kind: 'valley' },
            { d: 'M134,118 L108,118', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Peel & curl the 4 petals outward', 'zh-TW': '向外輕捲四片百合花瓣' },
        desc: { en: 'Gently pull each of the four upper pointed petals downward and outward; curl each tip softly around a pencil or finger.', 'zh-TW': '將上方四片尖花瓣逐一往外拉開，用手指或筆桿輕捲花瓣尖端做出自然弧度。' },
        svg: {
          paper: [
            { pts: [[100,168],[80,104],[120,104]], side: 'dark' },
            { pts: [[80,104],[34,64],[64,78]], side: 'front' },
            { pts: [[120,104],[166,64],[136,78]], side: 'front' },
            { pts: [[84,104],[100,36],[116,104]], side: 'mid' }
          ],
          lines: [
            { x1: 72, y1: 92, x2: 52, y2: 74, type: 'M' },
            { x1: 128, y1: 92, x2: 148, y2: 74, type: 'M' }
          ],
          arrows: [
            { d: 'M82,66 C60,54 44,64 36,80', kind: 'mountain' },
            { d: 'M118,66 C140,54 156,64 164,80', kind: 'mountain' }
          ]
        }
      },
      {
        title: { en: 'Bloom your traditional lily!', 'zh-TW': '優雅傳統百合盛開！' },
        desc: { en: 'Open the center cup slightly from above so all four curved petals radiate symmetrically.', 'zh-TW': '從花心輕輕撐開立體杯狀，四片捲曲花瓣對稱綻放，傳統百合大功告成！' },
        badge: 'inflate',
        svg: {
          paper: [
            { pts: [[100,170],[80,106],[120,106]], side: 'dark' },
            { pts: [[86,106],[30,60],[72,72]], side: 'front' },
            { pts: [[114,106],[170,60],[128,72]], side: 'front' },
            { pts: [[84,106],[100,32],[116,106]], side: 'mid' },
            { pts: [[88,106],[100,126],[112,106]], side: 'back' }
          ],
          lines: [{ x1: 100, y1: 72, x2: 100, y2: 168, type: 'C' }],
          arrows: []
        }
      }
    ]
  },

  // =========================================================================
  // 14. FOUR-POINT STAR — 8 Steps, Flowers & Decor (2 dots)
  // =========================================================================
  {
    id: 'star',
    category: 'decor',
    difficulty: 2,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Four-Point Star', 'zh-TW': '四角星', 'zh-CN': '四角星', ja: '四芒星', ko: '네 꼭지 별',
      es: 'Estrella de 4 puntas', pt: 'Estrela de 4 pontas', fr: 'Étoile à 4 branches', de: 'Vierstern', it: 'Stella a 4 punte',
      ru: 'Четырёхлучевая звезда', tr: 'Dört Köşeli Yıldız', ar: 'نجمة رباعية', hi: 'चार कोनों वाला तारा', bn: 'চার কোণা তারা',
      id: 'Bintang 4 Sudut', vi: 'Sao bốn cánh', th: 'ดาวสี่แฉก'
    },
    timeMin: 5,
    icon: [
      { pts: [[50,10],[62,38],[90,50],[62,62],[50,90],[38,62],[10,50],[38,38]], shade: 'front' },
      { pts: [[50,10],[62,38],[50,50]], shade: 'mid' },
      { pts: [[90,50],[62,62],[50,50]], shade: 'dark' },
      { pts: [[50,90],[38,62],[50,50]], shade: 'mid' },
      { pts: [[10,50],[38,38],[50,50]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 50, y1: 0, x2: 50, y2: 100, type: 'V', step: 1, note: { en: 'Vertical center crease', 'zh-TW': '垂直中線谷線' } },
        { x1: 0, y1: 50, x2: 100, y2: 50, type: 'V', step: 1, note: { en: 'Horizontal center crease', 'zh-TW': '水平中線谷線' } },
        { x1: 50, y1: 0, x2: 0, y2: 50, type: 'V', step: 2, note: { en: 'Blintz top-left fold', 'zh-TW': '左上角座布團摺' } },
        { x1: 50, y1: 0, x2: 100, y2: 50, type: 'V', step: 2, note: { en: 'Blintz top-right fold', 'zh-TW': '右上角座布團摺' } },
        { x1: 0, y1: 50, x2: 50, y2: 100, type: 'V', step: 2, note: { en: 'Blintz bottom-left fold', 'zh-TW': '左下角座布團摺' } },
        { x1: 100, y1: 50, x2: 50, y2: 100, type: 'V', step: 2, note: { en: 'Blintz bottom-right fold', 'zh-TW': '右下角座布團摺' } },
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'C', step: 3, note: { en: 'Diagonal ray guide', 'zh-TW': '星芒對角參考線' } },
        { x1: 100, y1: 0, x2: 0, y2: 100, type: 'C', step: 3, note: { en: 'Diagonal ray guide', 'zh-TW': '星芒對角參考線' } },
        { x1: 25, y1: 25, x2: 75, y2: 25, type: 'M', step: 4, note: { en: 'Inner square ridge', 'zh-TW': '中央星盒山線' } },
        { x1: 75, y1: 25, x2: 75, y2: 75, type: 'M', step: 4, note: { en: 'Inner square ridge', 'zh-TW': '中央星盒山線' } },
        { x1: 75, y1: 75, x2: 25, y2: 75, type: 'M', step: 4, note: { en: 'Inner square ridge', 'zh-TW': '中央星盒山線' } },
        { x1: 25, y1: 75, x2: 25, y2: 25, type: 'M', step: 4, note: { en: 'Inner square ridge', 'zh-TW': '中央星盒山線' } },
        { x1: 50, y1: 0, x2: 25, y2: 25, type: 'V', step: 5, note: { en: 'Top star ray crease', 'zh-TW': '上方星角收尖線' } },
        { x1: 50, y1: 0, x2: 75, y2: 25, type: 'V', step: 5, note: { en: 'Top star ray crease', 'zh-TW': '上方星角收尖線' } },
        { x1: 100, y1: 50, x2: 75, y2: 25, type: 'V', step: 6, note: { en: 'Right star ray crease', 'zh-TW': '右側星角收尖線' } },
        { x1: 100, y1: 50, x2: 75, y2: 75, type: 'V', step: 6, note: { en: 'Right star ray crease', 'zh-TW': '右側星角收尖線' } },
        { x1: 50, y1: 100, x2: 75, y2: 75, type: 'V', step: 6, note: { en: 'Bottom star ray crease', 'zh-TW': '下方星角收尖線' } },
        { x1: 50, y1: 100, x2: 25, y2: 75, type: 'V', step: 6, note: { en: 'Bottom star ray crease', 'zh-TW': '下方星角收尖線' } },
        { x1: 0, y1: 50, x2: 25, y2: 75, type: 'V', step: 6, note: { en: 'Left star ray crease', 'zh-TW': '左側星角收尖線' } },
        { x1: 0, y1: 50, x2: 25, y2: 25, type: 'V', step: 6, note: { en: 'Left star ray crease', 'zh-TW': '左側星角收尖線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Fold center cross', 'zh-TW': '先摺十字中線' },
        desc: { en: 'Start color-side down. Fold in half horizontally and vertically, crease well, and unfold.', 'zh-TW': '色面朝下，水平與垂直各對摺一次並展開，標出正中心。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' }],
          lines: [
            { x1: 100, y1: 34, x2: 100, y2: 166, type: 'V' },
            { x1: 34, y1: 100, x2: 166, y2: 100, type: 'V' }
          ],
          arrows: [{ d: 'M146,100 C124,72 76,72 54,100', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Blintz all four corners to center', 'zh-TW': '四角向中心摺（座布團摺）' },
        desc: { en: 'Fold all four corners neatly to the center intersection to form a smaller square.', 'zh-TW': '將四個角精準往中心點對齊摺入，形成較小的正方形。' },
        svg: {
          paper: [
            { pts: [[53,53],[147,53],[147,147],[53,147]], side: 'front' },
            { pts: [[53,53],[147,53],[100,100]], side: 'mid' },
            { pts: [[53,147],[147,147],[100,100]], side: 'mid' }
          ],
          lines: [
            { x1: 53, y1: 53, x2: 147, y2: 147, type: 'C' },
            { x1: 147, y1: 53, x2: 53, y2: 147, type: 'C' }
          ],
          arrows: [
            { d: 'M38,38 L78,78', kind: 'valley' },
            { d: 'M162,38 L122,78', kind: 'valley' },
            { d: 'M38,162 L78,122', kind: 'valley' },
            { d: 'M162,162 L122,122', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Pre-crease diagonals', 'zh-TW': '壓實對角線參考痕' },
        desc: { en: 'Fold the smaller square diagonally both ways and unfold to make crisp ray guides.', 'zh-TW': '將小正方形沿兩條對角線對摺壓實並展開，為星芒稜線打底。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[53,53],[147,53],[147,147],[53,147]], side: 'front' }],
          lines: [
            { x1: 53, y1: 53, x2: 147, y2: 147, type: 'V' },
            { x1: 147, y1: 53, x2: 53, y2: 147, type: 'V' }
          ],
          arrows: [{ d: 'M132,68 C110,100 90,110 68,132', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Fold the four center tips back outward', 'zh-TW': '將中心四片尖角往外反摺' },
        desc: { en: 'Pull each of the four triangular tips from the center back outward so their points reach the four outer edges.', 'zh-TW': '把中心四個三角尖端分別往四邊外緣反摺出去，露出中央菱形。' },
        svg: {
          paper: [
            { pts: [[53,53],[147,53],[147,147],[53,147]], side: 'back' },
            { pts: [[76,76],[124,76],[100,44]], side: 'front' },
            { pts: [[124,76],[124,124],[156,100]], side: 'front' },
            { pts: [[124,124],[76,124],[100,156]], side: 'front' },
            { pts: [[76,124],[76,76],[44,100]], side: 'front' }
          ],
          lines: [
            { x1: 76, y1: 76, x2: 124, y2: 76, type: 'V' },
            { x1: 124, y1: 76, x2: 124, y2: 124, type: 'V' },
            { x1: 124, y1: 124, x2: 76, y2: 124, type: 'V' },
            { x1: 76, y1: 124, x2: 76, y2: 76, type: 'V' }
          ],
          arrows: [
            { d: 'M100,92 L100,52', kind: 'valley' },
            { d: 'M108,100 L148,100', kind: 'valley' },
            { d: 'M100,108 L100,148', kind: 'valley' },
            { d: 'M92,100 L52,100', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Sharpen the top ray', 'zh-TW': '將上方星角收尖' },
        desc: { en: 'Pinch the top outer corner inward along both flanking edges to form a crisp pointed star ray.', 'zh-TW': '將上方星角的左右兩緣往內收攏壓平，形成銳利星芒。' },
        svg: {
          paper: [
            { pts: [[100,32],[122,78],[147,100],[122,122],[100,156],[78,122],[53,100],[78,78]], side: 'front' },
            { pts: [[100,32],[122,78],[100,100]], side: 'mid' }
          ],
          lines: [
            { x1: 100, y1: 32, x2: 78, y2: 78, type: 'V' },
            { x1: 100, y1: 32, x2: 122, y2: 78, type: 'V' }
          ],
          arrows: [
            { d: 'M64,58 L88,68', kind: 'valley' },
            { d: 'M136,58 L112,68', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Sharpen the other three rays', 'zh-TW': '收尖其餘三個星角' },
        desc: { en: 'Repeat the same pinch-and-sharpen fold on the right, bottom, and left rays so all four points match.', 'zh-TW': '以相同方式將右、下、左三個星角一一收尖對齊。' },
        svg: {
          paper: [
            { pts: [[100,28],[120,80],[172,100],[120,120],[100,172],[80,120],[28,100],[80,80]], side: 'front' },
            { pts: [[100,28],[120,80],[100,100]], side: 'mid' },
            { pts: [[172,100],[120,120],[100,100]], side: 'dark' },
            { pts: [[100,172],[80,120],[100,100]], side: 'mid' },
            { pts: [[28,100],[80,80],[100,100]], side: 'dark' }
          ],
          lines: [
            { x1: 100, y1: 28, x2: 100, y2: 172, type: 'C' },
            { x1: 28, y1: 100, x2: 172, y2: 100, type: 'C' }
          ],
          arrows: [{ d: 'M152,136 L128,124', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Flip to the front side', 'zh-TW': '翻到正面' },
        desc: { en: 'Turn the star over to reveal the clean four-pointed compass star.', 'zh-TW': '翻到正面，即可看見俐落對稱的四角星面。' },
        badge: 'flip',
        svg: {
          paper: [{ pts: [[100,28],[120,80],[172,100],[120,120],[100,172],[80,120],[28,100],[80,80]], side: 'front' }],
          lines: [{ x1: 80, y1: 80, x2: 120, y2: 120, type: 'C' }],
          arrows: [{ d: 'M64,100 C88,78 112,78 136,100', kind: 'flip' }]
        }
      },
      {
        title: { en: 'Sculpt the 3D ridges', 'zh-TW': '捏出立體星稜完成！' },
        desc: { en: 'Pinch the four main ridges from the center outward so the star catches light like a jewel.', 'zh-TW': '由中心向外輕捏四條主星稜，讓四角星呈現立體寶石般的光影！' },
        badge: 'inflate',
        svg: {
          paper: [
            { pts: [[100,24],[120,80],[100,100]], side: 'mid' },
            { pts: [[100,24],[80,80],[100,100]], side: 'front' },
            { pts: [[176,100],[120,80],[100,100]], side: 'front' },
            { pts: [[176,100],[120,120],[100,100]], side: 'dark' },
            { pts: [[100,176],[120,120],[100,100]], side: 'mid' },
            { pts: [[100,176],[80,120],[100,100]], side: 'dark' },
            { pts: [[24,100],[80,120],[100,100]], side: 'front' },
            { pts: [[24,100],[80,80],[100,100]], side: 'mid' }
          ],
          lines: [
            { x1: 100, y1: 24, x2: 100, y2: 176, type: 'M' },
            { x1: 24, y1: 100, x2: 176, y2: 100, type: 'M' }
          ],
          arrows: []
        }
      }
    ]
  },

  // =========================================================================
  // 15. PAPER CROWN — 7 Steps, Flowers & Decor (2 dots)
  // =========================================================================
  {
    id: 'crown',
    category: 'decor',
    difficulty: 2,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Paper Crown', 'zh-TW': '皇冠', 'zh-CN': '皇冠', ja: '王冠', ko: '왕관',
      es: 'Corona', pt: 'Coroa', fr: 'Couronne', de: 'Krone', it: 'Corona',
      ru: 'Корона', tr: 'Taç', ar: 'تاج', hi: 'मुकुट', bn: 'মুকুট',
      id: 'Mahkota', vi: 'Vương miện', th: 'มงกุฎ'
    },
    timeMin: 4,
    icon: [
      { pts: [[18,76],[18,32],[40,52],[50,24],[60,52],[82,32],[82,76]], shade: 'front' },
      { pts: [[18,62],[82,62],[82,76],[18,76]], shade: 'dark' },
      { pts: [[40,52],[50,24],[60,52]], shade: 'mid' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 50, y1: 0, x2: 50, y2: 100, type: 'V', step: 1, note: { en: 'Vertical center line', 'zh-TW': '垂直中線谷線' } },
        { x1: 0, y1: 50, x2: 100, y2: 50, type: 'V', step: 1, note: { en: 'Horizontal center line', 'zh-TW': '水平中線谷線' } },
        { x1: 0, y1: 25, x2: 100, y2: 25, type: 'V', step: 2, note: { en: 'Upper quarter fold', 'zh-TW': '上四分之一摺線' } },
        { x1: 0, y1: 75, x2: 100, y2: 75, type: 'V', step: 2, note: { en: 'Lower quarter band', 'zh-TW': '下四分之一帽簷線' } },
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'C', step: 3, note: { en: 'Diagonal guide', 'zh-TW': '對角參考線' } },
        { x1: 100, y1: 0, x2: 0, y2: 100, type: 'C', step: 3, note: { en: 'Diagonal guide', 'zh-TW': '對角參考線' } },
        { x1: 0, y1: 50, x2: 50, y2: 0, type: 'M', step: 4, note: { en: 'Center peak left slope', 'zh-TW': '主冠尖左側山線' } },
        { x1: 100, y1: 50, x2: 50, y2: 0, type: 'M', step: 4, note: { en: 'Center peak right slope', 'zh-TW': '主冠尖右側山線' } },
        { x1: 25, y1: 50, x2: 25, y2: 100, type: 'V', step: 5, note: { en: 'Left crown peak fold', 'zh-TW': '左冠尖摺線' } },
        { x1: 75, y1: 50, x2: 75, y2: 100, type: 'V', step: 5, note: { en: 'Right crown peak fold', 'zh-TW': '右冠尖摺線' } },
        { x1: 0, y1: 87.5, x2: 100, y2: 87.5, type: 'V', step: 6, note: { en: 'Crown rim lock band', 'zh-TW': '冠緣反摺鎖邊' } }
      ]
    },
    steps: [
      {
        title: { en: 'Fold center cross & unfold', 'zh-TW': '先摺十字中線' },
        desc: { en: 'Start color-side down. Fold in half horizontally and vertically, crease firmly, and unfold.', 'zh-TW': '色面朝下，水平與垂直各對摺一次並展開成十字格線。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' }],
          lines: [
            { x1: 100, y1: 34, x2: 100, y2: 166, type: 'V' },
            { x1: 34, y1: 100, x2: 166, y2: 100, type: 'V' }
          ],
          arrows: [{ d: 'M100,48 C76,78 76,122 100,152', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Fold top & bottom edges to center', 'zh-TW': '上下兩邊向水平中線摺' },
        desc: { en: 'Bring both the top and bottom edges to meet cleanly along the horizontal centerline.', 'zh-TW': '將上邊與下邊往水平中線對齊摺入，做出均勻的四等分折線。' },
        svg: {
          paper: [
            { pts: [[34,67],[166,67],[166,133],[34,133]], side: 'front' },
            { pts: [[34,67],[166,67],[166,100],[34,100]], side: 'mid' }
          ],
          lines: [
            { x1: 34, y1: 67, x2: 166, y2: 67, type: 'V' },
            { x1: 34, y1: 133, x2: 166, y2: 133, type: 'V' }
          ],
          arrows: [
            { d: 'M100,40 L100,90', kind: 'valley' },
            { d: 'M100,160 L100,110', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Unfold top & mark upper diagonals', 'zh-TW': '展開上半並摺出對角線' },
        desc: { en: 'Unfold the upper flap and crease the two diagonals from the top center down to the left and right midpoints.', 'zh-TW': '展開上半部，從頂邊中點向左右中點摺出兩條斜向對角摺痕。' },
        svg: {
          paper: [
            { pts: [[34,34],[166,34],[166,133],[34,133]], side: 'back' },
            { pts: [[34,100],[166,100],[166,133],[34,133]], side: 'front' }
          ],
          lines: [
            { x1: 100, y1: 34, x2: 34, y2: 100, type: 'V' },
            { x1: 100, y1: 34, x2: 166, y2: 100, type: 'V' }
          ],
          arrows: [{ d: 'M44,44 L84,84', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Form the tall center crown peak', 'zh-TW': '收出高聳的中央主冠尖' },
        desc: { en: 'Fold the top left and top right corners down behind the diagonal lines to create a crisp central triangle peak.', 'zh-TW': '順著兩條斜線將左上與右上角向後收折，中央就會立起俐落的主冠尖。' },
        svg: {
          paper: [
            { pts: [[100,42],[166,108],[166,142],[34,142],[34,108]], side: 'front' },
            { pts: [[100,42],[146,108],[54,108]], side: 'mid' }
          ],
          lines: [
            { x1: 100, y1: 42, x2: 54, y2: 108, type: 'M' },
            { x1: 100, y1: 42, x2: 146, y2: 108, type: 'M' }
          ],
          arrows: [
            { d: 'M46,60 L72,88', kind: 'mountain' },
            { d: 'M154,60 L128,88', kind: 'mountain' }
          ]
        }
      },
      {
        title: { en: 'Raise the left and right side peaks', 'zh-TW': '摺起左右兩座側冠尖' },
        desc: { en: 'Fold the outer left and right flaps upward to stand beside the center peak, creating the classic three-point silhouette.', 'zh-TW': '將左右兩側外角向上立摺，與主冠尖並列成經典三尖皇冠輪廓。' },
        svg: {
          paper: [
            { pts: [[40,144],[40,66],[76,104],[100,46],[124,104],[160,66],[160,144]], side: 'front' },
            { pts: [[76,104],[100,46],[124,104]], side: 'mid' }
          ],
          lines: [
            { x1: 68, y1: 104, x2: 68, y2: 144, type: 'V' },
            { x1: 132, y1: 104, x2: 132, y2: 144, type: 'V' }
          ],
          arrows: [
            { d: 'M36,118 L48,78', kind: 'valley' },
            { d: 'M164,118 L152,78', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold the bottom rim up to lock', 'zh-TW': '底邊向上翻摺鎖定冠緣' },
        desc: { en: 'Fold the lower strip upward once more to create a sturdy horizontal crown band that holds all three peaks together.', 'zh-TW': '將下方帽簷再往上摺一層壓實，做成厚實平穩的皇冠底座。' },
        svg: {
          paper: [
            { pts: [[40,146],[40,64],[76,102],[100,46],[124,102],[160,64],[160,146]], side: 'front' },
            { pts: [[40,122],[160,122],[160,146],[40,146]], side: 'dark' }
          ],
          lines: [{ x1: 40, y1: 122, x2: 160, y2: 122, type: 'V' }],
          arrows: [{ d: 'M100,156 L100,128', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Open the rim & stand!', 'zh-TW': '微撐底座，立體皇冠完成！' },
        desc: { en: 'Gently open the bottom pocket so the crown curves slightly and stands proudly on its own.', 'zh-TW': '輕輕撐開底部口袋，皇冠就能立體站穩在桌上或當小擺飾！' },
        badge: 'inflate',
        svg: {
          paper: [
            { pts: [[38,148],[38,62],[76,100],[100,44],[124,100],[162,62],[162,148]], side: 'front' },
            { pts: [[76,100],[100,44],[124,100]], side: 'mid' },
            { pts: [[38,122],[162,122],[162,148],[38,148]], side: 'dark' }
          ],
          lines: [{ x1: 38, y1: 122, x2: 162, y2: 122, type: 'C' }],
          arrows: []
        }
      }
    ]
  },

  // =========================================================================
  // 16. BOW TIE — 8 Steps, Flowers & Decor (2 dots)
  // =========================================================================
  {
    id: 'bowtie',
    category: 'decor',
    difficulty: 2,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Bow Tie', 'zh-TW': '領結', 'zh-CN': '领结', ja: 'リボン', ko: '나비넥타이',
      es: 'Moño', pt: 'Gravata borboleta', fr: 'Nœud papillon', de: 'Fliege', it: 'Papillon',
      ru: 'Бантик', tr: 'Papyon', ar: 'ربطة عنق', hi: 'बो टाई', bn: 'বো টাই',
      id: 'Dasi Kupu-kupu', vi: 'Nơ giấy', th: 'โบว์หูกระต่าย'
    },
    timeMin: 5,
    icon: [
      { pts: [[16,28],[48,46],[48,54],[16,72]], shade: 'front' },
      { pts: [[84,28],[52,46],[52,54],[84,72]], shade: 'front' },
      { pts: [[44,42],[56,42],[56,58],[44,58]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 50, y1: 0, x2: 50, y2: 100, type: 'V', step: 1, note: { en: 'Vertical center fold', 'zh-TW': '垂直中線谷線' } },
        { x1: 0, y1: 50, x2: 100, y2: 50, type: 'V', step: 1, note: { en: 'Horizontal center fold', 'zh-TW': '水平中線谷線' } },
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'M', step: 2, note: { en: 'Main diagonal crease', 'zh-TW': '主對角線山線' } },
        { x1: 100, y1: 0, x2: 0, y2: 100, type: 'M', step: 2, note: { en: 'Cross diagonal crease', 'zh-TW': '交叉對角線山線' } },
        { x1: 40, y1: 40, x2: 60, y2: 40, type: 'V', step: 4, note: { en: 'Center knot upper edge', 'zh-TW': '領結中心結上緣' } },
        { x1: 60, y1: 40, x2: 60, y2: 60, type: 'V', step: 4, note: { en: 'Center knot right edge', 'zh-TW': '領結中心結右緣' } },
        { x1: 60, y1: 60, x2: 40, y2: 60, type: 'V', step: 4, note: { en: 'Center knot lower edge', 'zh-TW': '領結中心結下緣' } },
        { x1: 40, y1: 60, x2: 40, y2: 40, type: 'V', step: 4, note: { en: 'Center knot left edge', 'zh-TW': '領結中心結左緣' } },
        { x1: 0, y1: 25, x2: 40, y2: 40, type: 'V', step: 6, note: { en: 'Left bow taper crease', 'zh-TW': '左側蝴蝶結收腰線' } },
        { x1: 0, y1: 75, x2: 40, y2: 60, type: 'V', step: 6, note: { en: 'Left bow lower taper', 'zh-TW': '左側下收腰線' } },
        { x1: 100, y1: 25, x2: 60, y2: 40, type: 'V', step: 6, note: { en: 'Right bow taper crease', 'zh-TW': '右側蝴蝶結收腰線' } },
        { x1: 100, y1: 75, x2: 60, y2: 60, type: 'V', step: 6, note: { en: 'Right bow lower taper', 'zh-TW': '右側下收腰線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Fold midlines & unfold', 'zh-TW': '先摺十字中線' },
        desc: { en: 'Start color-side down. Fold in half horizontally and vertically, crease well, and unfold.', 'zh-TW': '色面朝下，水平與垂直各對摺一次並展開。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' }],
          lines: [
            { x1: 100, y1: 34, x2: 100, y2: 166, type: 'V' },
            { x1: 34, y1: 100, x2: 166, y2: 100, type: 'V' }
          ],
          arrows: [{ d: 'M146,100 C124,72 76,72 54,100', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Flip & crease both diagonals', 'zh-TW': '翻面摺兩條對角線' },
        desc: { en: 'Flip color-side up. Fold both diagonals sharply and unfold.', 'zh-TW': '翻至色面朝上，摺出兩條對角線後展開。' },
        badge: 'flip',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'front' }],
          lines: [
            { x1: 34, y1: 34, x2: 166, y2: 166, type: 'V' },
            { x1: 166, y1: 34, x2: 34, y2: 166, type: 'V' }
          ],
          arrows: [{ d: 'M144,56 C120,108 108,120 56,144', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Collapse into a Square Base', 'zh-TW': '收合成正方形基本形' },
        desc: { en: 'Collapse along the creases into a flat diamond with the closed point at the top.', 'zh-TW': '順著摺痕收合成開口朝下的正方形基本形。' },
        svg: {
          paper: [
            { pts: [[100,36],[164,100],[100,164],[36,100]], side: 'front' },
            { pts: [[100,36],[152,100],[100,164],[48,100]], side: 'mid' }
          ],
          lines: [{ x1: 100, y1: 36, x2: 100, y2: 164, type: 'C' }],
          arrows: [
            { d: 'M36,100 L70,100', kind: 'push' },
            { d: 'M164,100 L130,100', kind: 'push' }
          ]
        }
      },
      {
        title: { en: 'Fold the closed top corner down slightly', 'zh-TW': '將頂端封閉小角往下摺' },
        desc: { en: 'Fold the small closed top tip downward about 20% of the height and unfold—this forms the square center knot.', 'zh-TW': '將頂部封閉尖角向下摺一小段並壓實後展開，這是領結正中央的小方結。' },
        badge: 'unfold',
        svg: {
          paper: [
            { pts: [[100,36],[164,100],[100,164],[36,100]], side: 'front' },
            { pts: [[82,54],[118,54],[100,72]], side: 'dark' }
          ],
          lines: [{ x1: 82, y1: 54, x2: 118, y2: 54, type: 'V' }],
          arrows: [{ d: 'M100,40 L100,68', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Open flat & squash the center square', 'zh-TW': '攤開紙面並壓出中央小方結' },
        desc: { en: 'Open the paper flat again and push the center square knot flat while keeping the diagonals pinched outward.', 'zh-TW': '將紙攤開，把剛剛壓出的中心小正方形平壓固定，順勢將四角往外拉。' },
        svg: {
          paper: [
            { pts: [[34,34],[166,34],[166,166],[34,166]], side: 'front' },
            { pts: [[86,86],[114,86],[114,114],[86,114]], side: 'dark' }
          ],
          lines: [
            { x1: 86, y1: 86, x2: 114, y2: 86, type: 'V' },
            { x1: 114, y1: 86, x2: 114, y2: 114, type: 'V' },
            { x1: 114, y1: 114, x2: 86, y2: 114, type: 'V' },
            { x1: 86, y1: 114, x2: 86, y2: 86, type: 'V' }
          ],
          arrows: [{ d: 'M100,64 L100,90', kind: 'push' }]
        }
      },
      {
        title: { en: 'Taper both left and right wings', 'zh-TW': '收窄左右蝴蝶結翼片' },
        desc: { en: 'Fold the top and bottom edges diagonally inward toward the center knot so the bow takes its hourglass shape.', 'zh-TW': '將上下多餘邊角向中心結斜摺收進，左右兩側立刻呈現飽滿的蝴蝶結輪廓。' },
        svg: {
          paper: [
            { pts: [[34,62],[88,90],[88,110],[34,138]], side: 'front' },
            { pts: [[166,62],[112,90],[112,110],[166,138]], side: 'front' },
            { pts: [[88,88],[112,88],[112,112],[88,112]], side: 'dark' }
          ],
          lines: [
            { x1: 34, y1: 62, x2: 88, y2: 90, type: 'V' },
            { x1: 34, y1: 138, x2: 88, y2: 110, type: 'V' },
            { x1: 166, y1: 62, x2: 112, y2: 90, type: 'V' },
            { x1: 166, y1: 138, x2: 112, y2: 110, type: 'V' }
          ],
          arrows: [
            { d: 'M56,46 L68,74', kind: 'valley' },
            { d: 'M144,154 L132,126', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Tuck the back flaps flat', 'zh-TW': '整理背面多餘翼角' },
        desc: { en: 'Flip to the back and fold any protruding top/bottom points cleanly behind the bow wings.', 'zh-TW': '翻到背面，將上下多出的尖角平整收進領結翼片後方。' },
        badge: 'flip',
        svg: {
          paper: [
            { pts: [[34,62],[88,90],[88,110],[34,138]], side: 'mid' },
            { pts: [[166,62],[112,90],[112,110],[166,138]], side: 'mid' },
            { pts: [[88,88],[112,88],[112,112],[88,112]], side: 'dark' }
          ],
          lines: [{ x1: 88, y1: 100, x2: 112, y2: 100, type: 'C' }],
          arrows: [{ d: 'M100,66 L100,88', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Flip & crisp your bow tie!', 'zh-TW': '翻回正面，精緻領結完成！' },
        desc: { en: 'Turn it back over and gently puff the left and right loops around the square center knot.', 'zh-TW': '翻回正面，輕輕捏出左右結翼的立體感，時尚摺紙領結完成！' },
        badge: 'inflate',
        svg: {
          paper: [
            { pts: [[30,58],[88,88],[88,112],[30,142]], side: 'front' },
            { pts: [[170,58],[112,88],[112,112],[170,142]], side: 'front' },
            { pts: [[86,86],[114,86],[114,114],[86,114]], side: 'dark' }
          ],
          lines: [
            { x1: 30, y1: 100, x2: 86, y2: 100, type: 'C' },
            { x1: 114, y1: 100, x2: 170, y2: 100, type: 'C' }
          ],
          arrows: []
        }
      }
    ]
  },

  // =========================================================================
  // 17. MASU BOX — 8 Steps, Everyday & Practical (2 dots)
  // =========================================================================
  {
    id: 'box',
    category: 'everyday',
    difficulty: 2,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Masu Box', 'zh-TW': '實用方盒', 'zh-CN': '实用方盒', ja: '枡（ます）箱', ko: '종이 상자',
      es: 'Caja Masu', pt: 'Caixa Masu', fr: 'Boîte Masu', de: 'Masu-Schachtel', it: 'Scatola Masu',
      ru: 'Коробочка масу', tr: 'Masu Kutusu', ar: 'صندوق ماسو', hi: 'मासु बॉक्स', bn: 'মাসু বাক্স',
      id: 'Kotak Masu', vi: 'Hộp giấy Masu', th: 'กล่องมาสุ'
    },
    timeMin: 5,
    icon: [
      { pts: [[22,38],[78,38],[78,80],[22,80]], shade: 'front' },
      { pts: [[22,38],[34,24],[86,24],[78,38]], shade: 'mid' },
      { pts: [[78,38],[86,24],[86,66],[78,80]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 50, y1: 0, x2: 50, y2: 100, type: 'V', step: 1, note: { en: 'Vertical midline', 'zh-TW': '垂直中線谷線' } },
        { x1: 0, y1: 50, x2: 100, y2: 50, type: 'V', step: 1, note: { en: 'Horizontal midline', 'zh-TW': '水平中線谷線' } },
        { x1: 50, y1: 0, x2: 0, y2: 50, type: 'V', step: 2, note: { en: 'Blintz top-left fold', 'zh-TW': '左上角向心摺' } },
        { x1: 50, y1: 0, x2: 100, y2: 50, type: 'V', step: 2, note: { en: 'Blintz top-right fold', 'zh-TW': '右上角向心摺' } },
        { x1: 0, y1: 50, x2: 50, y2: 100, type: 'V', step: 2, note: { en: 'Blintz bottom-left fold', 'zh-TW': '左下角向心摺' } },
        { x1: 100, y1: 50, x2: 50, y2: 100, type: 'V', step: 2, note: { en: 'Blintz bottom-right fold', 'zh-TW': '右下角向心摺' } },
        { x1: 25, y1: 25, x2: 75, y2: 75, type: 'V', step: 3, note: { en: 'Upper-right wall crease', 'zh-TW': '盒壁三分摺痕' } },
        { x1: 75, y1: 25, x2: 25, y2: 75, type: 'V', step: 3, note: { en: 'Upper-left wall crease', 'zh-TW': '盒壁三分摺痕' } },
        { x1: 25, y1: 0, x2: 25, y2: 100, type: 'C', step: 4, note: { en: 'Left quarter grid', 'zh-TW': '左四分之一格線' } },
        { x1: 75, y1: 0, x2: 75, y2: 100, type: 'C', step: 4, note: { en: 'Right quarter grid', 'zh-TW': '右四分之一格線' } },
        { x1: 0, y1: 25, x2: 100, y2: 25, type: 'C', step: 4, note: { en: 'Top quarter grid', 'zh-TW': '上四分之一格線' } },
        { x1: 0, y1: 75, x2: 100, y2: 75, type: 'C', step: 4, note: { en: 'Bottom quarter grid', 'zh-TW': '下四分之一格線' } },
        { x1: 37.5, y1: 12.5, x2: 87.5, y2: 62.5, type: 'V', step: 6, note: { en: 'Wall fold hinge A', 'zh-TW': '立起盒壁折線 A' } },
        { x1: 12.5, y1: 37.5, x2: 62.5, y2: 87.5, type: 'V', step: 6, note: { en: 'Wall fold hinge B', 'zh-TW': '立起盒壁折線 B' } },
        { x1: 62.5, y1: 12.5, x2: 12.5, y2: 62.5, type: 'V', step: 7, note: { en: 'End wall lock hinge C', 'zh-TW': '盒端內扣鎖邊 C' } },
        { x1: 87.5, y1: 37.5, x2: 37.5, y2: 87.5, type: 'V', step: 7, note: { en: 'End wall lock hinge D', 'zh-TW': '盒端內扣鎖邊 D' } }
      ]
    },
    steps: [
      {
        title: { en: 'Crease the center cross', 'zh-TW': '先摺十字中線' },
        desc: { en: 'Place the square color-side down. Fold in half horizontally and vertically, crease firmly, and unfold.', 'zh-TW': '色面朝下，水平與垂直各對摺一次並展開，找出中心交叉點。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' }],
          lines: [
            { x1: 100, y1: 34, x2: 100, y2: 166, type: 'V' },
            { x1: 34, y1: 100, x2: 166, y2: 100, type: 'V' }
          ],
          arrows: [{ d: 'M146,100 C124,72 76,72 54,100', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Fold all four corners to center', 'zh-TW': '四角向中心摺（座布團）' },
        desc: { en: 'Bring all four corners neatly to the center intersection to make a smaller rotated square.', 'zh-TW': '將四個角精準摺向中心點，形成較小的正方形（色面朝外）。' },
        svg: {
          paper: [
            { pts: [[53,53],[147,53],[147,147],[53,147]], side: 'front' },
            { pts: [[53,53],[147,53],[100,100]], side: 'mid' },
            { pts: [[53,147],[147,147],[100,100]], side: 'mid' }
          ],
          lines: [
            { x1: 53, y1: 53, x2: 147, y2: 147, type: 'C' },
            { x1: 147, y1: 53, x2: 53, y2: 147, type: 'C' }
          ],
          arrows: [
            { d: 'M36,36 L76,76', kind: 'valley' },
            { d: 'M164,36 L124,76', kind: 'valley' },
            { d: 'M36,164 L76,124', kind: 'valley' },
            { d: 'M164,164 L124,124', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold top & bottom edges to center', 'zh-TW': '上下兩邊向中線對摺' },
        desc: { en: 'Fold the top and bottom edges of the smaller square to meet at the horizontal centerline, crease sharply, then unfold.', 'zh-TW': '將小正方形的上邊與下邊往水平中線對摺壓實後展開，做出上下兩道盒壁折線。' },
        badge: 'unfold',
        svg: {
          paper: [
            { pts: [[53,53],[147,53],[147,147],[53,147]], side: 'front' },
            { pts: [[53,76],[147,76],[147,124],[53,124]], side: 'active' }
          ],
          lines: [
            { x1: 53, y1: 76, x2: 147, y2: 76, type: 'V' },
            { x1: 53, y1: 124, x2: 147, y2: 124, type: 'V' }
          ],
          arrows: [
            { d: 'M100,56 L100,92', kind: 'unfold' },
            { d: 'M100,144 L100,108', kind: 'unfold' }
          ]
        }
      },
      {
        title: { en: 'Fold left & right edges to center', 'zh-TW': '左右兩邊向中線對摺' },
        desc: { en: 'Repeat horizontally: fold the left and right edges to the vertical centerline, crease well, and unfold.', 'zh-TW': '再將左邊與右邊往垂直中線對摺壓實並展開，紙面就有了完整的盒底九宮格。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[53,53],[147,53],[147,147],[53,147]], side: 'front' }],
          lines: [
            { x1: 76, y1: 53, x2: 76, y2: 147, type: 'V' },
            { x1: 124, y1: 53, x2: 124, y2: 147, type: 'V' },
            { x1: 53, y1: 76, x2: 147, y2: 76, type: 'C' },
            { x1: 53, y1: 124, x2: 147, y2: 124, type: 'C' }
          ],
          arrows: [
            { d: 'M56,100 L92,100', kind: 'unfold' },
            { d: 'M144,100 L108,100', kind: 'unfold' }
          ]
        }
      },
      {
        title: { en: 'Unfold top & bottom triangular flaps', 'zh-TW': '展開上下兩片大三角' },
        desc: { en: 'Open out the top and bottom corner flaps only, leaving the left and right triangles folded inward.', 'zh-TW': '只把上、下兩片角瓣向外攤開，保持左、右兩片仍向中心摺著。' },
        svg: {
          paper: [
            { pts: [[100,20],[147,67],[147,133],[100,180],[53,133],[53,67]], side: 'back' },
            { pts: [[53,67],[100,100],[53,133]], side: 'front' },
            { pts: [[147,67],[100,100],[147,133]], side: 'front' }
          ],
          lines: [
            { x1: 76, y1: 44, x2: 76, y2: 156, type: 'V' },
            { x1: 124, y1: 44, x2: 124, y2: 156, type: 'V' }
          ],
          arrows: [
            { d: 'M100,90 L100,32', kind: 'valley' },
            { d: 'M100,110 L100,168', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Raise the left & right box walls', 'zh-TW': '立起左右兩道垂直盒壁' },
        desc: { en: 'Fold the left and right edges upward along the vertical quarter creases so two parallel walls stand at 90°.', 'zh-TW': '沿左右兩條折線將兩側向上立起 90°，形成方盒的左右側壁。' },
        svg: {
          paper: [
            { pts: [[74,26],[126,26],[126,174],[74,174]], side: 'front' },
            { pts: [[74,74],[126,74],[126,126],[74,126]], side: 'back' }
          ],
          lines: [
            { x1: 74, y1: 74, x2: 126, y2: 74, type: 'V' },
            { x1: 74, y1: 126, x2: 126, y2: 126, type: 'V' }
          ],
          arrows: [
            { d: 'M52,100 L72,100', kind: 'push' },
            { d: 'M148,100 L128,100', kind: 'push' }
          ]
        }
      },
      {
        title: { en: 'Fold the front & back walls in to lock', 'zh-TW': '把前後壁往盒內反扣鎖緊' },
        desc: { en: 'Pinch the four corners along their diagonal creases and fold the top and bottom flaps over the rims down onto the box floor.', 'zh-TW': '順著角落斜痕捏起，將前後兩端往盒子內部向下反摺貼平盒底，盒身立刻緊密鎖住！' },
        svg: {
          paper: [
            { pts: [[56,64],[144,64],[144,148],[56,148]], side: 'front' },
            { pts: [[56,64],[74,44],[158,44],[144,64]], side: 'mid' },
            { pts: [[74,44],[144,64],[144,116],[74,96]], side: 'backShadow' }
          ],
          lines: [
            { x1: 56, y1: 64, x2: 144, y2: 64, type: 'V' },
            { x1: 74, y1: 44, x2: 158, y2: 44, type: 'V' }
          ],
          arrows: [
            { d: 'M100,32 L100,76', kind: 'valley' },
            { d: 'M100,164 L100,120', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Crisp all edges — Masu Box ready!', 'zh-TW': '壓實四稜，實用方盒完成！' },
        desc: { en: 'Press the inside floor flaps flat and sharpen all four vertical corners. Make a second box with slightly larger paper for a matching lid!', 'zh-TW': '壓平盒底四片三角瓣與四角稜線就完成了！用稍微大一點的紙再摺一個，就是完美盒蓋。' },
        tip: { en: 'Use a square 5 mm larger to fold a snug matching lid.', 'zh-TW': '用邊長多 5 mm 的紙再摺一個即可當盒蓋。' },
        badge: 'inflate',
        svg: {
          paper: [
            { pts: [[48,74],[136,74],[136,154],[48,154]], side: 'front' },
            { pts: [[48,74],[70,48],[156,48],[136,74]], side: 'mid' },
            { pts: [[136,74],[156,48],[156,128],[136,154]], side: 'dark' }
          ],
          lines: [{ x1: 70, y1: 48, x2: 136, y2: 74, type: 'C' }],
          arrows: []
        }
      }
    ]
  },

  // =========================================================================
  // 18. PAPER CUP — 6 Steps, Everyday & Practical (1 dot)
  // =========================================================================
  {
    id: 'cup',
    category: 'everyday',
    difficulty: 1,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Paper Cup', 'zh-TW': '紙杯', 'zh-CN': '纸杯', ja: '紙コップ', ko: '종이컵',
      es: 'Vaso de papel', pt: 'Copo de papel', fr: 'Gobelet en papier', de: 'Papierbecher', it: 'Bicchiere di carta',
      ru: 'Стаканчик', tr: 'Kağıt Bardak', ar: 'كوب ورقي', hi: 'कागज़ का कप', bn: 'কাগজের কাপ',
      id: 'Gelas Kertas', vi: 'Cốc giấy', th: 'แก้วกระดาษ'
    },
    timeMin: 2,
    icon: [
      { pts: [[24,30],[76,30],[66,82],[34,82]], shade: 'front' },
      { pts: [[24,30],[76,30],[50,48]], shade: 'mid' },
      { pts: [[34,82],[66,82],[50,48]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'V', step: 1, note: { en: 'Main diagonal fold', 'zh-TW': '主對角線谷線' } },
        { x1: 0, y1: 50, x2: 50, y2: 100, type: 'C', step: 2, note: { en: 'Right alignment guide', 'zh-TW': '右側對齊記號線' } },
        { x1: 50, y1: 100, x2: 20, y2: 20, type: 'V', step: 3, note: { en: 'Right corner fold across', 'zh-TW': '右角斜摺線' } },
        { x1: 0, y1: 50, x2: 80, y2: 80, type: 'V', step: 4, note: { en: 'Left corner fold across', 'zh-TW': '左角對稱斜摺線' } },
        { x1: 20, y1: 20, x2: 80, y2: 80, type: 'V', step: 5, note: { en: 'Front rim fold-down', 'zh-TW': '前側杯口下摺線' } },
        { x1: 20, y1: 20, x2: 80, y2: 80, type: 'M', step: 6, note: { en: 'Back rim fold-down', 'zh-TW': '後側杯口反摺線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Fold square into a triangle', 'zh-TW': '對角摺成大三角形' },
        desc: { en: 'Start color-side down and fold diagonally in half so the long folded edge is at the bottom.', 'zh-TW': '色面朝下，沿對角線對摺成底邊朝下的大三角形。' },
        svg: {
          paper: [
            { pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' },
            { pts: [[34,166],[166,166],[166,34]], side: 'active' }
          ],
          lines: [{ x1: 34, y1: 166, x2: 166, y2: 34, type: 'V' }],
          arrows: [{ d: 'M56,56 C96,90 116,110 144,144', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Find the edge midpoint', 'zh-TW': '對折標出側邊中點' },
        desc: { en: 'Bring the top apex down to the bottom edge briefly to pinch a midpoint mark along the left and right slopes, then unfold.', 'zh-TW': '將頂角暫時往下對齊底邊輕壓出左右斜邊中點後展開。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[100,48],[174,152],[26,152]], side: 'front' }],
          lines: [{ x1: 63, y1: 100, x2: 137, y2: 100, type: 'C' }],
          arrows: [{ d: 'M100,56 L100,140', kind: 'unfold' }],
          dots: [[63,100],[137,100]]
        }
      },
      {
        title: { en: 'Fold right corner across to left slope', 'zh-TW': '右角橫摺至左斜邊中點' },
        desc: { en: 'Fold the right bottom corner over so its tip touches the left sloped edge horizontally.', 'zh-TW': '將右下角往左橫摺，使尖端平貼左側斜邊中點，形成水平上緣。' },
        svg: {
          paper: [
            { pts: [[100,48],[174,152],[26,152]], side: 'front' },
            { pts: [[63,100],[137,100],[112,152],[63,100]], side: 'mid' }
          ],
          lines: [{ x1: 137, y1: 100, x2: 112, y2: 152, type: 'V' }],
          arrows: [{ d: 'M162,142 C132,126 102,110 72,102', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Fold left corner across symmetrically', 'zh-TW': '左角對稱橫摺至右側' },
        desc: { en: 'Fold the left bottom corner across to meet the right folded edge so both overlapping flaps sit evenly.', 'zh-TW': '把左下角往右橫摺至右側折緣，左右兩層重疊對齊形成堅固杯身。' },
        svg: {
          paper: [
            { pts: [[100,48],[137,100],[63,100]], side: 'front' },
            { pts: [[63,100],[137,100],[124,152],[76,152]], side: 'mid' }
          ],
          lines: [{ x1: 63, y1: 100, x2: 76, y2: 152, type: 'V' }],
          arrows: [{ d: 'M38,142 C68,126 98,110 128,102', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Fold the front top flap down', 'zh-TW': '表層頂角向下反摺' },
        desc: { en: 'Take only the front layer of the top triangle and fold it straight down over the front of the cup.', 'zh-TW': '只取表層的頂部三角瓣，向下摺貼在杯身正面固定。' },
        svg: {
          paper: [
            { pts: [[63,100],[137,100],[124,154],[76,154]], side: 'front' },
            { pts: [[63,100],[137,100],[100,136]], side: 'dark' }
          ],
          lines: [{ x1: 63, y1: 100, x2: 137, y2: 100, type: 'V' }],
          arrows: [{ d: 'M100,56 L100,126', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Fold back flap down & open cup!', 'zh-TW': '背面頂角後摺並撐開紙杯！' },
        desc: { en: 'Fold the remaining back top flap downward behind the cup, then gently open the rim from above—ready to hold dry snacks or water!', 'zh-TW': '將背面剩餘的頂角往後下摺固定，從上方輕輕撐開杯口，實用傳統紙杯完成！' },
        badge: 'inflate',
        svg: {
          paper: [
            { pts: [[56,74],[144,74],[126,158],[74,158]], side: 'front' },
            { pts: [[56,74],[144,74],[100,114]], side: 'mid' }
          ],
          lines: [{ x1: 56, y1: 74, x2: 144, y2: 74, type: 'M' }],
          arrows: [{ d: 'M100,60 L100,82', kind: 'push' }]
        }
      }
    ]
  },

  // =========================================================================
  // 19. MINI ENVELOPE — 6 Steps, Everyday & Practical (1 dot)
  // =========================================================================
  {
    id: 'envelope',
    category: 'everyday',
    difficulty: 1,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Mini Envelope', 'zh-TW': '迷你信封', 'zh-CN': '迷你信封', ja: 'ミニ封筒', ko: '미니 봉투',
      es: 'Mini sobre', pt: 'Mini envelope', fr: 'Mini enveloppe', de: 'Mini-Umschlag', it: 'Mini busta',
      ru: 'Мини-конверт', tr: 'Mini Zarf', ar: 'مظروف صغير', hi: 'मिनी लिफाफा', bn: 'মিনি খাম',
      id: 'Amplop Mini', vi: 'Phong bì mini', th: 'ซองจดหมายจิ๋ว'
    },
    timeMin: 2,
    icon: [
      { pts: [[16,32],[84,32],[84,74],[16,74]], shade: 'front' },
      { pts: [[16,32],[84,32],[50,58]], shade: 'mid' },
      { pts: [[16,74],[84,74],[50,52]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'C', step: 1, note: { en: 'Diagonal guide A', 'zh-TW': '對角參考線 A' } },
        { x1: 100, y1: 0, x2: 0, y2: 100, type: 'C', step: 1, note: { en: 'Diagonal guide B', 'zh-TW': '對角參考線 B' } },
        { x1: 50, y1: 100, x2: 100, y2: 50, type: 'V', step: 2, note: { en: 'Bottom pocket fold-up', 'zh-TW': '底角上摺線' } },
        { x1: 16, y1: 84, x2: 68, y2: 32, type: 'V', step: 3, note: { en: 'Left side flap hinge', 'zh-TW': '左側邊內摺線' } },
        { x1: 32, y1: 68, x2: 84, y2: 16, type: 'V', step: 4, note: { en: 'Right side flap hinge', 'zh-TW': '右側邊內摺線' } },
        { x1: 0, y1: 50, x2: 50, y2: 0, type: 'V', step: 5, note: { en: 'Top envelope seal flap', 'zh-TW': '信封蓋下摺線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Crease diagonals to find center', 'zh-TW': '摺出對角線找中心' },
        desc: { en: 'Place color-side down like a diamond. Fold top-to-bottom and left-to-right, crease lightly, and unfold.', 'zh-TW': '色面朝下擺成菱形，上下與左右對摺後展開，標出正中心。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[100,26],[174,100],[100,174],[26,100]], side: 'back' }],
          lines: [
            { x1: 100, y1: 26, x2: 100, y2: 174, type: 'V' },
            { x1: 26, y1: 100, x2: 174, y2: 100, type: 'V' }
          ],
          arrows: [{ d: 'M100,44 C78,76 78,124 100,156', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Fold bottom corner to center', 'zh-TW': '底角向上摺至中心點' },
        desc: { en: 'Bring the bottom corner up so its tip meets the center cross—this forms the pocket floor.', 'zh-TW': '將底角往上對齊中心點，做出信封下層口袋。' },
        svg: {
          paper: [
            { pts: [[100,26],[174,100],[137,137],[63,137],[26,100]], side: 'back' },
            { pts: [[63,137],[137,137],[100,100]], side: 'front' }
          ],
          lines: [{ x1: 63, y1: 137, x2: 137, y2: 137, type: 'V' }],
          arrows: [{ d: 'M100,168 L100,108', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Fold left corner slightly past center', 'zh-TW': '左角往內摺過中心線' },
        desc: { en: 'Fold the left corner inward so its edge aligns cleanly with the vertical side of the pocket.', 'zh-TW': '將左角往內摺起，略超過中心線約 5 mm，構成平整左側壁。' },
        svg: {
          paper: [
            { pts: [[100,26],[174,100],[137,137],[63,137],[63,63]], side: 'back' },
            { pts: [[63,137],[137,137],[100,100]], side: 'front' },
            { pts: [[63,63],[63,137],[108,100]], side: 'mid' }
          ],
          lines: [{ x1: 63, y1: 63, x2: 63, y2: 137, type: 'V' }],
          arrows: [{ d: 'M32,100 L102,100', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Fold right corner symmetrically', 'zh-TW': '右角對稱向內摺' },
        desc: { en: 'Fold the right corner inward to overlap the left flap cleanly—you now have a crisp rectangular body.', 'zh-TW': '將右角往內摺並微微重疊左瓣，信封主體矩形就成形了。' },
        svg: {
          paper: [
            { pts: [[100,26],[137,63],[63,63]], side: 'back' },
            { pts: [[63,63],[137,63],[137,137],[63,137]], side: 'front' },
            { pts: [[137,63],[137,137],[92,100]], side: 'mid' }
          ],
          lines: [{ x1: 137, y1: 63, x2: 137, y2: 137, type: 'V' }],
          arrows: [{ d: 'M168,100 L98,100', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Fold the top flap down', 'zh-TW': '將上方信封蓋向下摺' },
        desc: { en: 'Bring the top triangular flap straight down over the body to close the envelope.', 'zh-TW': '將上方三角形信封蓋向下摺平，即可蓋住信封開口。' },
        svg: {
          paper: [
            { pts: [[48,74],[152,74],[152,146],[48,146]], side: 'front' },
            { pts: [[48,74],[152,74],[100,118]], side: 'mid' }
          ],
          lines: [{ x1: 48, y1: 74, x2: 152, y2: 74, type: 'V' }],
          arrows: [{ d: 'M100,36 L100,112', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Tuck tip into pocket to seal!', 'zh-TW': '尖端插入口袋即完成封口！' },
        desc: { en: 'Slip the top flap’s tip neatly into the overlapping triangle pocket below—no glue or tape needed.', 'zh-TW': '把信封蓋尖端插進下方的重疊三角夾層裡，免膠水就能俐落封口！' },
        svg: {
          paper: [
            { pts: [[44,70],[156,70],[156,146],[44,146]], side: 'front' },
            { pts: [[44,146],[156,146],[100,104]], side: 'dark' },
            { pts: [[44,70],[156,70],[100,114]], side: 'mid' }
          ],
          lines: [{ x1: 44, y1: 70, x2: 156, y2: 70, type: 'C' }],
          arrows: [{ d: 'M100,98 L100,120', kind: 'push' }]
        }
      }
    ]
  },

  // =========================================================================
  // 20. CORNER BOOKMARK — 6 Steps, Everyday & Practical (1 dot)
  // =========================================================================
  {
    id: 'bookmark',
    category: 'everyday',
    difficulty: 1,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Corner Bookmark', 'zh-TW': '角書籤', 'zh-CN': '角书签', ja: 'コーナーしおり', ko: '모서리 책갈피',
      es: 'Marcapáginas de esquina', pt: 'Marcador de canto', fr: 'Marque-page d’angle', de: 'Eck-Lesezeichen', it: 'Segnalibro ad angolo',
      ru: 'Закладка-уголок', tr: 'Köşe Ayracı', ar: 'فاصل كتب زاوية', hi: 'कॉर्नर बुकमार्क', bn: 'কর্নার বুকমার্ক',
      id: 'Pembatas Buku Sudut', vi: 'Đánh dấu trang góc', th: 'ที่คั่นหนังสือมุม'
    },
    timeMin: 2,
    icon: [
      { pts: [[20,20],[80,20],[20,80]], shade: 'front' },
      { pts: [[20,20],[56,20],[20,56]], shade: 'mid' },
      { pts: [[56,20],[80,20],[20,80],[20,56]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'V', step: 1, note: { en: 'Main diagonal fold', 'zh-TW': '主對角線谷線' } },
        { x1: 50, y1: 50, x2: 100, y2: 50, type: 'V', step: 2, note: { en: 'Right flap up to apex', 'zh-TW': '右角上摺線' } },
        { x1: 50, y1: 50, x2: 50, y2: 100, type: 'V', step: 2, note: { en: 'Left flap up to apex', 'zh-TW': '左角上摺線' } },
        { x1: 50, y1: 0, x2: 100, y2: 50, type: 'V', step: 4, note: { en: 'Front pocket triangle fold', 'zh-TW': '前層書籤口袋線' } },
        { x1: 0, y1: 50, x2: 50, y2: 100, type: 'V', step: 5, note: { en: 'Left tuck-in lock', 'zh-TW': '左瓣塞入鎖定線' } },
        { x1: 50, y1: 50, x2: 100, y2: 0, type: 'C', step: 6, note: { en: 'Page corner slot guide', 'zh-TW': '書頁插槽參考線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Fold diagonally into a triangle', 'zh-TW': '對角摺成大三角形' },
        desc: { en: 'Start color-side down and fold diagonally in half so the long folded edge sits at the bottom.', 'zh-TW': '色面朝下，沿對角線對摺成底邊朝下的大三角形。' },
        svg: {
          paper: [
            { pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' },
            { pts: [[34,166],[166,166],[166,34]], side: 'active' }
          ],
          lines: [{ x1: 34, y1: 166, x2: 166, y2: 34, type: 'V' }],
          arrows: [{ d: 'M56,56 C96,90 116,110 144,144', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Fold both bottom corners up to apex', 'zh-TW': '左右底角向上對齊頂角' },
        desc: { en: 'Bring the left and right bottom corners up to meet the top point, creasing cleanly into a diamond.', 'zh-TW': '將左右兩個底角向上對齊頂角壓實，形成正菱形。' },
        svg: {
          paper: [
            { pts: [[100,48],[174,152],[26,152]], side: 'front' },
            { pts: [[100,48],[100,152],[63,100]], side: 'mid' },
            { pts: [[100,48],[100,152],[137,100]], side: 'mid' }
          ],
          lines: [
            { x1: 100, y1: 152, x2: 63, y2: 100, type: 'V' },
            { x1: 100, y1: 152, x2: 137, y2: 100, type: 'V' }
          ],
          arrows: [
            { d: 'M42,140 C58,108 76,84 94,58', kind: 'valley' },
            { d: 'M158,140 C142,108 124,84 106,58', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Unfold both corners back open', 'zh-TW': '將左右兩角展開還原' },
        desc: { en: 'Open the left and right flaps back out flat—you now have crisp guide creases ready for tucking.', 'zh-TW': '將剛剛上摺的左右兩角展開回原位，留下清楚的對稱摺痕。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[100,48],[174,152],[26,152]], side: 'front' }],
          lines: [
            { x1: 100, y1: 152, x2: 63, y2: 100, type: 'C' },
            { x1: 100, y1: 152, x2: 137, y2: 100, type: 'C' }
          ],
          arrows: [
            { d: 'M90,72 L46,136', kind: 'valley' },
            { d: 'M110,72 L154,136', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold the top front layer down', 'zh-TW': '將表層頂角向下摺至底邊' },
        desc: { en: 'Take ONLY the single top-layer apex and fold it down so its tip touches the center of the bottom edge.', 'zh-TW': '只取表層單張頂角向下摺，尖端對齊底邊正中點，做出書籤內袋。' },
        svg: {
          paper: [
            { pts: [[100,48],[174,152],[26,152]], side: 'front' },
            { pts: [[63,100],[137,100],[100,152]], side: 'back' }
          ],
          lines: [{ x1: 63, y1: 100, x2: 137, y2: 100, type: 'V' }],
          arrows: [{ d: 'M100,56 L100,144', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Tuck left & right flaps into the pocket', 'zh-TW': '將左右角摺起並塞進口袋' },
        desc: { en: 'Refold the left and right corners up along their creases, then slip both tips snugly inside the front pocket you just created.', 'zh-TW': '把左右兩角沿原摺痕往上摺，並將兩片尖端完全塞進剛剛摺好的三角形口袋內。' },
        svg: {
          paper: [
            { pts: [[100,48],[146,100],[100,152],[54,100]], side: 'front' },
            { pts: [[54,100],[146,100],[100,152]], side: 'mid' }
          ],
          lines: [
            { x1: 100, y1: 152, x2: 54, y2: 100, type: 'V' },
            { x1: 100, y1: 152, x2: 146, y2: 100, type: 'V' }
          ],
          arrows: [
            { d: 'M54,100 C74,108 86,118 96,136', kind: 'push' },
            { d: 'M146,100 C126,108 114,118 104,136', kind: 'push' }
          ]
        }
      },
      {
        title: { en: 'Slip onto any book page corner!', 'zh-TW': '套上書頁角落即刻使用！' },
        desc: { en: 'Your sturdy corner bookmark is done! Slide the open diagonal pocket right over the corner of your current page.', 'zh-TW': '牢固不脫落的角書籤完成！直接套在書頁右上角就能優雅記住閱讀進度。' },
        svg: {
          paper: [
            { pts: [[52,52],[148,52],[52,148]], side: 'front' },
            { pts: [[52,52],[112,52],[52,112]], side: 'mid' },
            { pts: [[112,52],[148,52],[52,148],[52,112]], side: 'dark' }
          ],
          lines: [{ x1: 52, y1: 112, x2: 112, y2: 52, type: 'C' }],
          arrows: []
        }
      }
    ]
  },

  // =========================================================================
  // 21. CHOPSTICK REST — 6 Steps, Everyday & Practical (1 dot, 2:1 Half-square)
  // =========================================================================
  {
    id: 'chopstick-rest',
    category: 'everyday',
    difficulty: 1,
    paper: { w: 100, h: 50, ratio: '2:1', en: 'Half-square 2:1', 'zh-TW': '半張正方形 2:1' },
    name: {
      en: 'Chopstick Rest', 'zh-TW': '筷架', 'zh-CN': '筷架', ja: '箸置き', ko: '젓가락 받침',
      es: 'Reposapalillos', pt: 'Descanso de hashi', fr: 'Repose-baguettes', de: 'Stäbchenbank', it: 'Poggiabacchette',
      ru: 'Подставка для палочек', tr: 'Çubuk Altlığı', ar: 'مسند عيدان الطعام', hi: 'चॉपस्टिक रेस्ट', bn: 'চপস্টিক রেস্ট',
      id: 'Tatakan Sumpit', vi: 'Gác đũa giấy', th: 'ที่วางตะเกียบ'
    },
    timeMin: 2,
    icon: [
      { pts: [[14,68],[38,38],[62,38],[86,68]], shade: 'front' },
      { pts: [[38,38],[62,38],[50,56]], shade: 'dark' },
      { pts: [[14,68],[86,68],[74,76],[26,76]], shade: 'mid' }
    ],
    cp: {
      w: 100, h: 50,
      segments: [
        { x1: 0, y1: 25, x2: 100, y2: 25, type: 'V', step: 1, note: { en: 'Long horizontal midline', 'zh-TW': '長邊水平中線' } },
        { x1: 0, y1: 12.5, x2: 100, y2: 12.5, type: 'V', step: 2, note: { en: 'Upper strip fold', 'zh-TW': '上緣向中線摺' } },
        { x1: 0, y1: 37.5, x2: 100, y2: 37.5, type: 'V', step: 2, note: { en: 'Lower strip fold', 'zh-TW': '下緣向中線摺' } },
        { x1: 50, y1: 0, x2: 50, y2: 50, type: 'V', step: 3, note: { en: 'Center cradle crease', 'zh-TW': '中央筷槽谷線' } },
        { x1: 30, y1: 0, x2: 30, y2: 50, type: 'M', step: 4, note: { en: 'Left mountain ridge', 'zh-TW': '左側山峰山線' } },
        { x1: 70, y1: 0, x2: 70, y2: 50, type: 'M', step: 4, note: { en: 'Right mountain ridge', 'zh-TW': '右側山峰山線' } },
        { x1: 15, y1: 0, x2: 15, y2: 50, type: 'V', step: 5, note: { en: 'Left foot base fold', 'zh-TW': '左腳平放谷線' } },
        { x1: 85, y1: 0, x2: 85, y2: 50, type: 'V', step: 5, note: { en: 'Right foot base fold', 'zh-TW': '右腳平放谷線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Fold the long strip in half', 'zh-TW': '長條紙先水平對摺' },
        desc: { en: 'Start with a 2:1 rectangle (or cut a square in half), color-side down. Fold long edge to long edge and unfold.', 'zh-TW': '使用 2:1 長方形（正方形對切一半），色面朝下，上下長邊對摺後展開。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[24,62],[176,62],[176,138],[24,138]], side: 'back' }],
          lines: [{ x1: 24, y1: 100, x2: 176, y2: 100, type: 'V' }],
          arrows: [{ d: 'M100,68 C82,92 82,108 100,132', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Fold top & bottom edges to center, then close', 'zh-TW': '上下向中線摺入再對摺成厚條' },
        desc: { en: 'Fold both long edges to the horizontal centerline, then fold the strip in half again lengthwise so it becomes thick and sturdy.', 'zh-TW': '將上下兩長邊往中線摺入，再沿中線對摺一次，變成厚實耐壓的長條。' },
        svg: {
          paper: [{ pts: [[24,84],[176,84],[176,116],[24,116]], side: 'front' }],
          lines: [{ x1: 24, y1: 100, x2: 176, y2: 100, type: 'V' }],
          arrows: [
            { d: 'M100,66 L100,88', kind: 'valley' },
            { d: 'M100,134 L100,112', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Mark the exact vertical center', 'zh-TW': '左右對摺找出中央點' },
        desc: { en: 'Fold the sturdy strip in half left-to-right, crease firmly, and unfold to make the central chopstick valley.', 'zh-TW': '將厚長條左右對摺壓實後展開，正中央即為架筷子的凹槽。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[24,86],[176,86],[176,114],[24,114]], side: 'front' }],
          lines: [{ x1: 100, y1: 86, x2: 100, y2: 114, type: 'V' }],
          arrows: [{ d: 'M158,100 C124,74 76,74 42,100', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Mountain-fold the two peaks', 'zh-TW': '左右兩側向下山摺出雙峰' },
        desc: { en: 'Make two crisp mountain folds about 20% left and right of center to form an M-shaped twin-peak bridge.', 'zh-TW': '在中心左右各約五分之一處向下山摺，紙條會立起優雅的 M 字雙峰。' },
        svg: {
          paper: [
            { pts: [[26,126],[68,74],[100,104],[132,74],[174,126],[164,136],[132,92],[100,122],[68,92],[36,136]], side: 'front' }
          ],
          lines: [
            { x1: 68, y1: 74, x2: 68, y2: 92, type: 'M' },
            { x1: 132, y1: 74, x2: 132, y2: 92, type: 'M' },
            { x1: 100, y1: 104, x2: 100, y2: 122, type: 'V' }
          ],
          arrows: [
            { d: 'M46,84 L34,116', kind: 'mountain' },
            { d: 'M154,84 L166,116', kind: 'mountain' }
          ]
        }
      },
      {
        title: { en: 'Flatten both outer feet', 'zh-TW': '將兩端摺平當底座' },
        desc: { en: 'Valley-fold the two outer ends slightly outward so the chopstick rest sits completely level on the table.', 'zh-TW': '將左右兩尾端微微向外谷摺放平，讓筷架穩固貼合桌面不滑動。' },
        svg: {
          paper: [
            { pts: [[22,126],[46,126],[72,80],[100,108],[128,80],[154,126],[178,126],[178,136],[146,136],[128,98],[100,124],[72,98],[54,136],[22,136]], side: 'front' }
          ],
          lines: [
            { x1: 48, y1: 126, x2: 54, y2: 136, type: 'V' },
            { x1: 152, y1: 126, x2: 146, y2: 136, type: 'V' }
          ],
          arrows: [
            { d: 'M34,110 L26,126', kind: 'valley' },
            { d: 'M166,110 L174,126', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Ready for the dining table!', 'zh-TW': '和風摺紙筷架完成！' },
        desc: { en: 'Adjust the center V-cradle angle to hold chopsticks, a brush, or a pen cleanly off the table.', 'zh-TW': '微調中央 V 型凹槽角度，不論放筷子、畫筆或鋼筆都俐落有質感！' },
        svg: {
          paper: [
            { pts: [[24,126],[66,76],[100,104],[134,76],[176,126],[148,138],[100,118],[52,138]], side: 'front' },
            { pts: [[66,76],[100,104],[134,76],[100,90]], side: 'dark' }
          ],
          lines: [{ x1: 100, y1: 90, x2: 100, y2: 118, type: 'C' }],
          arrows: []
        }
      }
    ]
  },

  // =========================================================================
  // 22. SAILBOAT — 6 Steps, Transport & Play (1 dot)
  // =========================================================================
  {
    id: 'sailboat',
    category: 'play',
    difficulty: 1,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Sailboat', 'zh-TW': '帆船', 'zh-CN': '帆船', ja: 'ヨット', ko: '돛단배',
      es: 'Velero', pt: 'Veleiro', fr: 'Voilier', de: 'Segelboot', it: 'Barca a vela',
      ru: 'Парусник', tr: 'Yelkenli', ar: 'مركب شراعي', hi: 'पाल नौका', bn: 'পালতোলা নৌকা',
      id: 'Perahu Layar', vi: 'Thuyền buồm', th: 'เรือใบ'
    },
    timeMin: 2,
    icon: [
      { pts: [[50,16],[50,64],[20,64]], shade: 'front' },
      { pts: [[54,28],[54,64],[80,64]], shade: 'mid' },
      { pts: [[16,68],[84,68],[72,84],[28,84]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'V', step: 1, note: { en: 'Main diagonal crease', 'zh-TW': '主對角線谷線' } },
        { x1: 100, y1: 0, x2: 0, y2: 100, type: 'V', step: 1, note: { en: 'Cross diagonal crease', 'zh-TW': '交叉對角線谷線' } },
        { x1: 50, y1: 0, x2: 100, y2: 50, type: 'V', step: 2, note: { en: 'Top-right blintz fold', 'zh-TW': '右上角向心摺' } },
        { x1: 0, y1: 50, x2: 50, y2: 100, type: 'V', step: 2, note: { en: 'Bottom-left blintz fold', 'zh-TW': '左下角向心摺' } },
        { x1: 20, y1: 80, x2: 80, y2: 20, type: 'V', step: 4, note: { en: 'Hull base horizontal fold', 'zh-TW': '船身底緣上摺線' } },
        { x1: 50, y1: 50, x2: 0, y2: 0, type: 'M', step: 5, note: { en: 'Secondary sail tuck', 'zh-TW': '副帆微調山線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Crease both diagonals', 'zh-TW': '先摺出兩條對角線' },
        desc: { en: 'Start color-side down. Fold both diagonals corner-to-corner, crease sharply, and unfold.', 'zh-TW': '色面朝下，將兩條對角線對摺壓實並展開。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' }],
          lines: [
            { x1: 34, y1: 34, x2: 166, y2: 166, type: 'V' },
            { x1: 166, y1: 34, x2: 34, y2: 166, type: 'V' }
          ],
          arrows: [{ d: 'M144,56 C122,108 108,122 56,144', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Fold left & right corners to center', 'zh-TW': '左右兩角向中心摺' },
        desc: { en: 'Rotate like a diamond. Fold the left and right corners neatly to the center intersection.', 'zh-TW': '擺成菱形，將左角與右角對齊中心點向內摺，露出雙帆輪廓。' },
        svg: {
          paper: [
            { pts: [[100,26],[137,63],[137,137],[100,174],[63,137],[63,63]], side: 'back' },
            { pts: [[63,63],[63,137],[100,100]], side: 'front' },
            { pts: [[137,63],[137,137],[100,100]], side: 'mid' }
          ],
          lines: [
            { x1: 63, y1: 63, x2: 63, y2: 137, type: 'V' },
            { x1: 137, y1: 63, x2: 137, y2: 137, type: 'V' }
          ],
          arrows: [
            { d: 'M32,100 L92,100', kind: 'valley' },
            { d: 'M168,100 L108,100', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold bottom half up behind the sails', 'zh-TW': '將下半部向上對摺' },
        desc: { en: 'Fold the bottom corner straight up to the top corner so the two colored sails frame the center mast.', 'zh-TW': '沿水平中線將下半部往上對摺，使左右兩帆整齊並立。' },
        svg: {
          paper: [
            { pts: [[100,44],[158,136],[42,136]], side: 'front' },
            { pts: [[100,44],[158,136],[100,136]], side: 'mid' }
          ],
          lines: [{ x1: 42, y1: 136, x2: 158, y2: 136, type: 'V' }],
          arrows: [{ d: 'M100,168 L100,64', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Fold bottom strip up for the hull', 'zh-TW': '底邊向上反摺做船身' },
        desc: { en: 'Fold the lower quarter of the triangle upward horizontally to create a crisp boat hull across the base.', 'zh-TW': '將底部約四分之一的高度向上水平摺起，做出俐落的船體。' },
        svg: {
          paper: [
            { pts: [[100,44],[154,126],[46,126]], side: 'front' },
            { pts: [[100,44],[154,126],[100,126]], side: 'mid' },
            { pts: [[46,126],[154,126],[140,148],[60,148]], side: 'dark' }
          ],
          lines: [{ x1: 46, y1: 126, x2: 154, y2: 126, type: 'V' }],
          arrows: [{ d: 'M100,158 L100,128', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Offset the second sail slightly', 'zh-TW': '微調右側副帆高低層次' },
        desc: { en: 'Slightly angle or fold down the right-hand sail tip so the twin sails show dynamic depth.', 'zh-TW': '將右側副帆微幅往下折一點高度，主帆高、副帆低更有乘風破浪的感覺！' },
        svg: {
          paper: [
            { pts: [[98,38],[98,126],[42,126]], side: 'front' },
            { pts: [[102,58],[102,126],[156,126]], side: 'mid' },
            { pts: [[42,126],[156,126],[140,150],[58,150]], side: 'dark' }
          ],
          lines: [{ x1: 102, y1: 58, x2: 156, y2: 126, type: 'M' }],
          arrows: [{ d: 'M122,52 L122,74', kind: 'mountain' }]
        }
      },
      {
        title: { en: 'Set sail!', 'zh-TW': '揚帆啟航，小帆船完成！' },
        desc: { en: 'Open the bottom fold just a touch so your twin-sail boat stands upright on any flat surface.', 'zh-TW': '微撐底部折層，雙帆小船就能穩穩立在桌上揚帆啟航！' },
        badge: 'inflate',
        svg: {
          paper: [
            { pts: [[98,36],[98,124],[38,124]], side: 'front' },
            { pts: [[104,56],[104,124],[160,124]], side: 'mid' },
            { pts: [[38,128],[160,128],[142,154],[56,154]], side: 'dark' }
          ],
          lines: [{ x1: 56, y1: 154, x2: 142, y2: 154, type: 'C' }],
          arrows: []
        }
      }
    ]
  },

  // =========================================================================
  // 23. WATERBOMB BALLOON — 8 Steps, Transport & Play (2 dots)
  // =========================================================================
  {
    id: 'balloon',
    category: 'play',
    difficulty: 2,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Waterbomb Balloon', 'zh-TW': '氣球（水炸彈）', 'zh-CN': '纸气球', ja: '風船', ko: '종이 풍선',
      es: 'Globo de papel', pt: 'Balão de papel', fr: 'Ballon en papier', de: 'Papierballon', it: 'Palloncino di carta',
      ru: 'Бумажный шарик', tr: 'Kağıt Balon', ar: 'بالون ورقي', hi: 'कागज़ का गुब्बारा', bn: 'কাগজের বেলুন',
      id: 'Balon Kertas', vi: 'Bóng giấy', th: 'ลูกโป่งกระดาษ'
    },
    timeMin: 5,
    icon: [
      { pts: [[50,14],[84,50],[50,86],[16,50]], shade: 'front' },
      { pts: [[50,14],[84,50],[50,50]], shade: 'mid' },
      { pts: [[50,50],[84,50],[50,86]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 50, y1: 0, x2: 50, y2: 100, type: 'V', step: 1, note: { en: 'Vertical center fold', 'zh-TW': '垂直中線谷線' } },
        { x1: 0, y1: 50, x2: 100, y2: 50, type: 'V', step: 1, note: { en: 'Horizontal center fold', 'zh-TW': '水平中線谷線' } },
        { x1: 0, y1: 0, x2: 100, y2: 100, type: 'M', step: 2, note: { en: 'Main diagonal mountain', 'zh-TW': '主對角線山線' } },
        { x1: 100, y1: 0, x2: 0, y2: 100, type: 'M', step: 2, note: { en: 'Cross diagonal mountain', 'zh-TW': '交叉對角線山線' } },
        { x1: 50, y1: 50, x2: 25, y2: 75, type: 'V', step: 4, note: { en: 'Left corner up to apex', 'zh-TW': '左底角上摺線' } },
        { x1: 50, y1: 50, x2: 75, y2: 75, type: 'V', step: 4, note: { en: 'Right corner up to apex', 'zh-TW': '右底角上摺線' } },
        { x1: 50, y1: 50, x2: 25, y2: 25, type: 'V', step: 4, note: { en: 'Back left flap up', 'zh-TW': '背面左角上摺線' } },
        { x1: 50, y1: 50, x2: 75, y2: 25, type: 'V', step: 4, note: { en: 'Back right flap up', 'zh-TW': '背面右角上摺線' } },
        { x1: 25, y1: 50, x2: 50, y2: 75, type: 'V', step: 5, note: { en: 'Side point inward fold', 'zh-TW': '側角向心摺線' } },
        { x1: 75, y1: 50, x2: 50, y2: 75, type: 'V', step: 5, note: { en: 'Side point inward fold', 'zh-TW': '側角向心摺線' } },
        { x1: 25, y1: 50, x2: 50, y2: 25, type: 'V', step: 5, note: { en: 'Back side point fold', 'zh-TW': '背面側角向心摺線' } },
        { x1: 75, y1: 50, x2: 50, y2: 25, type: 'V', step: 5, note: { en: 'Back side point fold', 'zh-TW': '背面側角向心摺線' } },
        { x1: 37.5, y1: 62.5, x2: 62.5, y2: 62.5, type: 'M', step: 6, note: { en: 'Pocket locking tab', 'zh-TW': '鎖袋插片折線' } },
        { x1: 37.5, y1: 37.5, x2: 62.5, y2: 37.5, type: 'M', step: 6, note: { en: 'Back pocket locking tab', 'zh-TW': '背面鎖袋插片折線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Fold center cross', 'zh-TW': '先摺十字中線' },
        desc: { en: 'Start color-side up. Fold horizontally and vertically in half, crease well, and unfold.', 'zh-TW': '色面朝上，水平與垂直各對摺一次並展開。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'front' }],
          lines: [
            { x1: 100, y1: 34, x2: 100, y2: 166, type: 'V' },
            { x1: 34, y1: 100, x2: 166, y2: 100, type: 'V' }
          ],
          arrows: [{ d: 'M146,100 C124,72 76,72 54,100', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Flip & crease both diagonals', 'zh-TW': '翻面摺兩條對角線' },
        desc: { en: 'Flip to the white side. Fold both diagonals corner-to-corner, crease sharply, and unfold.', 'zh-TW': '翻至白面，將兩條對角線對摺壓實並展開。' },
        badge: 'flip',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' }],
          lines: [
            { x1: 34, y1: 34, x2: 166, y2: 166, type: 'V' },
            { x1: 166, y1: 34, x2: 34, y2: 166, type: 'V' }
          ],
          arrows: [{ d: 'M144,56 C122,108 108,122 56,144', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Collapse into a Waterbomb Base', 'zh-TW': '收合成水炸彈雙三角基本形' },
        desc: { en: 'Push the left and right horizontal midpoints inward so the paper collapses into a double-layered triangle.', 'zh-TW': '將左右中線往內推壓，自然收合為雙層等腰三角形（水炸彈基本形）。' },
        svg: {
          paper: [
            { pts: [[100,42],[168,154],[32,154]], side: 'front' },
            { pts: [[100,42],[152,154],[48,154]], side: 'mid' }
          ],
          lines: [{ x1: 100, y1: 42, x2: 100, y2: 154, type: 'C' }],
          arrows: [
            { d: 'M34,116 L68,116', kind: 'push' },
            { d: 'M166,116 L132,116', kind: 'push' }
          ]
        }
      },
      {
        title: { en: 'Fold all four bottom corners to the top', 'zh-TW': '正反面四個底角全往上摺至頂角' },
        desc: { en: 'Fold the front left and right bottom corners up to the top apex, then flip over and repeat on the back two corners.', 'zh-TW': '將正面左右底角向上對齊頂角，翻面後再把背面兩角同樣上摺，形成小菱形。' },
        svg: {
          paper: [
            { pts: [[100,42],[154,98],[100,154],[46,98]], side: 'front' },
            { pts: [[100,42],[100,154],[46,98]], side: 'mid' }
          ],
          lines: [
            { x1: 100, y1: 154, x2: 46, y2: 98, type: 'V' },
            { x1: 100, y1: 154, x2: 154, y2: 98, type: 'V' }
          ],
          arrows: [
            { d: 'M42,142 C58,108 76,80 94,54', kind: 'valley' },
            { d: 'M158,142 C142,108 124,80 106,54', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold side corners to the center', 'zh-TW': '正反面左右側角向中心摺' },
        desc: { en: 'Fold the left and right corners of the diamond inward to meet at the vertical centerline; flip and repeat on the back.', 'zh-TW': '將菱形左右兩角向垂直中線對齊摺入，翻面重複，四面皆形成小側口袋。' },
        svg: {
          paper: [
            { pts: [[100,42],[128,70],[128,126],[100,154],[72,126],[72,70]], side: 'front' },
            { pts: [[72,70],[72,126],[100,98]], side: 'mid' },
            { pts: [[128,70],[128,126],[100,98]], side: 'mid' }
          ],
          lines: [
            { x1: 72, y1: 70, x2: 72, y2: 126, type: 'V' },
            { x1: 128, y1: 70, x2: 128, y2: 126, type: 'V' }
          ],
          arrows: [
            { d: 'M48,98 L92,98', kind: 'valley' },
            { d: 'M152,98 L108,98', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Tuck the four loose top flaps into the side pockets', 'zh-TW': '將上方四片活瓣塞入兩側口袋鎖緊' },
        desc: { en: 'Take the two loose flaps at the top, fold them down, and tuck each one deep into the matching side pocket. Repeat on the back.', 'zh-TW': '把上方兩片活動尖瓣向下摺並塞進左右兩側的小口袋裡，翻面重複，封鎖整個氣球！' },
        tip: { en: 'Tucking all four tabs deeply keeps the cube balloon airtight when inflated.', 'zh-TW': '四片插舌塞深一點，吹氣時方塊氣球就不容易散開。' },
        svg: {
          paper: [
            { pts: [[72,66],[128,66],[128,134],[72,134]], side: 'front' },
            { pts: [[72,66],[100,98],[72,134]], side: 'mid' },
            { pts: [[128,66],[100,98],[128,134]], side: 'mid' }
          ],
          lines: [
            { x1: 72, y1: 66, x2: 100, y2: 66, type: 'V' },
            { x1: 100, y1: 66, x2: 128, y2: 66, type: 'V' }
          ],
          arrows: [
            { d: 'M88,52 C78,70 78,86 86,98', kind: 'push' },
            { d: 'M112,52 C122,70 122,86 114,98', kind: 'push' }
          ]
        }
      },
      {
        title: { en: 'Locate the tiny blowhole at the bottom', 'zh-TW': '找到底部的吹氣小孔' },
        desc: { en: 'Inspect both ends: one end is completely closed, while the other has a small natural opening.', 'zh-TW': '檢查上下兩端，會發現其中一端有個天然的菱形小吹氣孔。' },
        svg: {
          paper: [
            { pts: [[64,56],[136,56],[136,144],[64,144]], side: 'front' },
            { pts: [[64,56],[100,100],[64,144]], side: 'mid' },
            { pts: [[136,56],[100,100],[136,144]], side: 'dark' }
          ],
          lines: [{ x1: 100, y1: 56, x2: 100, y2: 144, type: 'C' }],
          dots: [[100,144]],
          arrows: [{ d: 'M100,168 L100,148', kind: 'push' }]
        }
      },
      {
        title: { en: 'Blow gently to inflate into a 3D cube!', 'zh-TW': '輕輕吹氣，立體紙氣球膨脹完成！' },
        desc: { en: 'Hold the sides lightly and blow a steady puff of air into the hole—watch the flat packet pop into a bouncy 3D paper balloon!', 'zh-TW': '輕扶兩側對準小孔吹一口氣，扁平紙包會瞬間「砰」一聲變成彈力十足的立體紙氣球！' },
        badge: 'inflate',
        svg: {
          paper: [
            { pts: [[56,64],[126,64],[126,144],[56,144]], side: 'front' },
            { pts: [[56,64],[84,42],[152,42],[126,64]], side: 'mid' },
            { pts: [[126,64],[152,42],[152,122],[126,144]], side: 'dark' }
          ],
          lines: [
            { x1: 56, y1: 64, x2: 126, y2: 144, type: 'C' },
            { x1: 126, y1: 64, x2: 56, y2: 144, type: 'C' }
          ],
          arrows: []
        }
      }
    ]
  },

  // =========================================================================
  // 24. PINWHEEL — 8 Steps, Transport & Play (2 dots)
  // =========================================================================
  {
    id: 'pinwheel',
    category: 'play',
    difficulty: 2,
    paper: { w: 100, h: 100, ratio: '1:1', en: 'Square 1:1', 'zh-TW': '正方形 1:1' },
    name: {
      en: 'Pinwheel', 'zh-TW': '風車', 'zh-CN': '风车', ja: '風車（かざぐるま）', ko: '바람개비',
      es: 'Molinete', pt: 'Catavento', fr: 'Moulin à vent', de: 'Windrad', it: 'Girandola',
      ru: 'Вертушка', tr: 'Rüzgar Gülü', ar: 'دوارة هوائية', hi: 'फिरकी', bn: 'পিনহুইল',
      id: 'Kincir Angin', vi: 'Chong chóng', th: 'กังหันลม'
    },
    timeMin: 5,
    icon: [
      { pts: [[50,50],[50,14],[84,14]], shade: 'front' },
      { pts: [[50,50],[86,50],[86,84]], shade: 'mid' },
      { pts: [[50,50],[50,86],[16,86]], shade: 'front' },
      { pts: [[50,50],[14,50],[14,16]], shade: 'dark' }
    ],
    cp: {
      w: 100, h: 100,
      segments: [
        { x1: 50, y1: 0, x2: 50, y2: 100, type: 'V', step: 1, note: { en: 'Vertical center fold', 'zh-TW': '垂直中線谷線' } },
        { x1: 0, y1: 50, x2: 100, y2: 50, type: 'V', step: 1, note: { en: 'Horizontal center fold', 'zh-TW': '水平中線谷線' } },
        { x1: 25, y1: 0, x2: 25, y2: 100, type: 'V', step: 2, note: { en: 'Left cupboard fold', 'zh-TW': '左側雙門摺線' } },
        { x1: 75, y1: 0, x2: 75, y2: 100, type: 'V', step: 2, note: { en: 'Right cupboard fold', 'zh-TW': '右側雙門摺線' } },
        { x1: 0, y1: 25, x2: 100, y2: 25, type: 'V', step: 3, note: { en: 'Top quarter fold', 'zh-TW': '上方四分之一摺線' } },
        { x1: 0, y1: 75, x2: 100, y2: 75, type: 'V', step: 3, note: { en: 'Bottom quarter fold', 'zh-TW': '下方四分之一摺線' } },
        { x1: 0, y1: 0, x2: 25, y2: 25, type: 'M', step: 4, note: { en: 'Top-left boat squash diagonal', 'zh-TW': '左上角撐開斜線' } },
        { x1: 100, y1: 0, x2: 75, y2: 25, type: 'M', step: 4, note: { en: 'Top-right boat squash diagonal', 'zh-TW': '右上角撐開斜線' } },
        { x1: 0, y1: 100, x2: 25, y2: 75, type: 'M', step: 5, note: { en: 'Bottom-left boat squash diagonal', 'zh-TW': '左下角撐開斜線' } },
        { x1: 100, y1: 100, x2: 75, y2: 75, type: 'M', step: 5, note: { en: 'Bottom-right boat squash diagonal', 'zh-TW': '右下角撐開斜線' } },
        { x1: 50, y1: 25, x2: 75, y2: 50, type: 'V', step: 6, note: { en: 'Top blade pivot', 'zh-TW': '上方風葉翻折線' } },
        { x1: 50, y1: 75, x2: 25, y2: 50, type: 'V', step: 7, note: { en: 'Bottom blade pivot', 'zh-TW': '下方風葉翻折線' } }
      ]
    },
    steps: [
      {
        title: { en: 'Fold center cross', 'zh-TW': '先摺十字中線' },
        desc: { en: 'Start color-side down. Fold horizontally and vertically in half, crease firmly, and unfold.', 'zh-TW': '色面朝下，水平與垂直各對摺一次並展開。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[34,34],[166,34],[166,166],[34,166]], side: 'back' }],
          lines: [
            { x1: 100, y1: 34, x2: 100, y2: 166, type: 'V' },
            { x1: 34, y1: 100, x2: 166, y2: 100, type: 'V' }
          ],
          arrows: [{ d: 'M146,100 C124,72 76,72 54,100', kind: 'unfold' }]
        }
      },
      {
        title: { en: 'Cupboard-fold left & right edges to center', 'zh-TW': '左右兩邊向中心雙門摺' },
        desc: { en: 'Fold the left and right edges inward so they meet cleanly along the vertical centerline.', 'zh-TW': '將左右兩邊往垂直中線對齊摺入，形成對開雙門形狀。' },
        svg: {
          paper: [
            { pts: [[67,34],[133,34],[133,166],[67,166]], side: 'front' },
            { pts: [[67,34],[100,34],[100,166],[67,166]], side: 'mid' }
          ],
          lines: [
            { x1: 67, y1: 34, x2: 67, y2: 166, type: 'V' },
            { x1: 133, y1: 34, x2: 133, y2: 166, type: 'V' }
          ],
          arrows: [
            { d: 'M40,100 L92,100', kind: 'valley' },
            { d: 'M160,100 L108,100', kind: 'valley' }
          ]
        }
      },
      {
        title: { en: 'Fold top & bottom edges to center', 'zh-TW': '上下兩邊向中心摺實再展開' },
        desc: { en: 'Bring both top and bottom edges to the horizontal centerline, crease sharply, then unfold them back to the tall rectangle.', 'zh-TW': '將上邊與下邊往水平中線摺實後再展開回長方形，保留上下兩條折線。' },
        badge: 'unfold',
        svg: {
          paper: [{ pts: [[67,34],[133,34],[133,166],[67,166]], side: 'front' }],
          lines: [
            { x1: 67, y1: 67, x2: 133, y2: 67, type: 'V' },
            { x1: 67, y1: 133, x2: 133, y2: 133, type: 'V' }
          ],
          arrows: [
            { d: 'M100,40 L100,90', kind: 'unfold' },
            { d: 'M100,160 L100,110', kind: 'unfold' }
          ]
        }
      },
      {
        title: { en: 'Squash-open the top corners outward', 'zh-TW': '撐開上方兩角壓成雙船頭' },
        desc: { en: 'Pull the inner upper-left and upper-right corners outward while flattening the top edge down to form two pointed boat bows.', 'zh-TW': '拉出上方左右內角往外展開，同時把上緣向下壓平，形成寬船頭造型。' },
        svg: {
          paper: [
            { pts: [[67,67],[133,67],[133,166],[67,166]], side: 'front' },
            { pts: [[34,67],[166,67],[133,100],[67,100]], side: 'mid' }
          ],
          lines: [
            { x1: 67, y1: 67, x2: 34, y2: 67, type: 'M' },
            { x1: 133, y1: 67, x2: 166, y2: 67, type: 'M' }
          ],
          arrows: [
            { d: 'M86,52 L48,74', kind: 'push' },
            { d: 'M114,52 L152,74', kind: 'push' }
          ]
        }
      },
      {
        title: { en: 'Squash-open the bottom corners too', 'zh-TW': '下方兩角同樣撐開成風車基本形' },
        desc: { en: 'Repeat the exact same outward squash on the bottom half to complete the traditional Windmill Base.', 'zh-TW': '以相同手法將下方兩角往外撐開壓平，即完成傳統「風車基本形」。' },
        svg: {
          paper: [
            { pts: [[34,67],[166,67],[133,100],[67,100]], side: 'mid' },
            { pts: [[67,100],[133,100],[166,133],[34,133]], side: 'front' }
          ],
          lines: [{ x1: 67, y1: 100, x2: 133, y2: 100, type: 'C' }],
          arrows: [
            { d: 'M86,148 L48,126', kind: 'push' },
            { d: 'M114,148 L152,126', kind: 'push' }
          ]
        }
      },
      {
        title: { en: 'Pivot top-right blade up', 'zh-TW': '將右上葉片向上翻轉' },
        desc: { en: 'Swing the upper-right pointed flap straight upward so it forms the first windmill blade.', 'zh-TW': '將右上角尖端向上翻折拉平，形成第一片風車葉片。' },
        svg: {
          paper: [
            { pts: [[100,100],[100,34],[166,34]], side: 'front' },
            { pts: [[34,67],[100,67],[100,100],[67,100]], side: 'mid' },
            { pts: [[67,100],[133,100],[166,133],[34,133]], side: 'front' }
          ],
          lines: [{ x1: 100, y1: 67, x2: 133, y2: 100, type: 'V' }],
          arrows: [{ d: 'M152,72 C148,50 132,42 114,40', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Pivot bottom-left blade down', 'zh-TW': '將左下葉片向下翻轉' },
        desc: { en: 'Swing the diagonally opposite lower-left flap straight downward to complete the four rotating blades.', 'zh-TW': '再將對角的左下尖端向下翻折拉平，四片對稱旋轉的風車葉片立刻成形！' },
        svg: {
          paper: [
            { pts: [[100,100],[100,34],[166,34]], side: 'front' },
            { pts: [[100,100],[166,100],[166,166]], side: 'mid' },
            { pts: [[100,100],[100,166],[34,166]], side: 'front' },
            { pts: [[100,100],[34,100],[34,34]], side: 'dark' }
          ],
          lines: [{ x1: 67, y1: 100, x2: 100, y2: 133, type: 'V' }],
          arrows: [{ d: 'M48,128 C52,150 68,158 86,160', kind: 'valley' }]
        }
      },
      {
        title: { en: 'Pinwheel complete!', 'zh-TW': '經典四葉風車完成！' },
        desc: { en: 'Press all four blades flat—or pin the center loosely to a straw or wooden stick to spin it in the breeze!', 'zh-TW': '壓平四片幾何葉片就完成了；中心插根圖釘固定在吸管或竹籤上，迎風就能轉起來！' },
        svg: {
          paper: [
            { pts: [[100,100],[100,32],[168,32]], side: 'front' },
            { pts: [[100,100],[168,100],[168,168]], side: 'mid' },
            { pts: [[100,100],[100,168],[32,168]], side: 'front' },
            { pts: [[100,100],[32,100],[32,32]], side: 'dark' }
          ],
          lines: [
            { x1: 100, y1: 32, x2: 100, y2: 168, type: 'C' },
            { x1: 32, y1: 100, x2: 168, y2: 100, type: 'C' }
          ],
          dots: [[100,100]],
          arrows: []
        }
      }
    ]
  }
];
