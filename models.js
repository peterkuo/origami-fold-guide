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
  }
];
