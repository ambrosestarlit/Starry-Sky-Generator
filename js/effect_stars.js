// 星のパーティクル配列
let stars = [];
// 流れ星の配列
let shootingStars = [];

/**
 * 星の色を生成
 * @param {string} colorMode - 'white', 'warm', 'cool', 'colorful'
 */
function generateStarColor(colorMode) {
  switch (colorMode) {
    case 'white':
      return { r: 255, g: 255, b: 255 };
    case 'warm':
      // 黄色〜オレンジ系
      const warmHue = Math.random() * 40 + 30; // 30-70度（黄色〜オレンジ）
      return hslToRgb(warmHue / 360, 0.3 + Math.random() * 0.3, 0.9 + Math.random() * 0.1);
    case 'cool':
      // 青白い星
      const coolRand = Math.random();
      if (coolRand < 0.6) {
        // 白系
        return { r: 255, g: 255, b: 255 };
      } else if (coolRand < 0.85) {
        // 青白い
        return { r: 200 + Math.random() * 55, g: 220 + Math.random() * 35, b: 255 };
      } else {
        // 淡い黄色
        return { r: 255, g: 255, b: 200 + Math.random() * 55 };
      }
    case 'colorful':
      // カラフル（赤、青、黄、白など）
      const hue = Math.random() * 360;
      return hslToRgb(hue / 360, 0.4 + Math.random() * 0.4, 0.8 + Math.random() * 0.2);
    default:
      return { r: 255, g: 255, b: 255 };
  }
}

/**
 * HSLからRGBに変換
 */
function hslToRgb(h, s, l) {
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

/**
 * 星を初期化
 * @param {number} width - キャンバス幅
 * @param {number} height - キャンバス高さ
 * @param {number} count - 星の数
 * @param {number} loopFrames - ループのフレーム数
 * @param {string} colorMode - 色モード
 * @param {number} sizeMultiplier - サイズ倍率（0.3〜3.0）
 */
export function initStars(width, height, count, loopFrames, colorMode, sizeMultiplier = 1.0) {
  stars = [];
  for (let i = 0; i < count; i++) {
    const color = generateStarColor(colorMode);
    // 基本サイズ（0.5〜3.5）にsizeMultiplierを掛ける
    const baseSize = Math.pow(Math.random(), 2) * 3 + 0.5;
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      // サイズは小さい星が多く、大きい星は少なく
      size: baseSize * sizeMultiplier,
      // 瞬きの位相（ループで繋がるように）
      twinklePhase: Math.random() * Math.PI * 2,
      // 瞬きの周波数（星ごとに少し違う）
      twinkleFreq: 0.8 + Math.random() * 0.4,
      // 基本の明るさ
      baseBrightness: 0.5 + Math.random() * 0.5,
      // 色
      color: color
    });
  }
}

/**
 * 流れ星を初期化
 * @param {number} width - キャンバス幅
 * @param {number} height - キャンバス高さ
 * @param {number} loopFrames - ループのフレーム数
 * @param {string} frequency - 頻度 ('rare', 'normal', 'frequent')
 */
export function initShootingStars(width, height, loopFrames, frequency) {
  shootingStars = [];
  
  // 頻度に応じた流れ星の数
  let count;
  switch (frequency) {
    case 'rare':
      count = 1 + Math.floor(Math.random() * 2); // 1-2
      break;
    case 'normal':
      count = 3 + Math.floor(Math.random() * 3); // 3-5
      break;
    case 'frequent':
      count = 6 + Math.floor(Math.random() * 5); // 6-10
      break;
    default:
      count = 3;
  }
  
  for (let i = 0; i < count; i++) {
    // 出現するフレームをランダムに決定
    const startFrame = Math.floor(Math.random() * loopFrames);
    // 流れ星の長さ（フレーム数）
    const duration = 15 + Math.floor(Math.random() * 20); // 15-35フレーム
    
    // 開始位置（画面上部〜左側から出現）
    const startX = Math.random() * width * 0.8 + width * 0.1;
    const startY = Math.random() * height * 0.3;
    
    // 角度（斜め下方向）
    const angle = Math.PI / 6 + Math.random() * Math.PI / 6; // 30-60度
    
    // 速度
    const speed = 15 + Math.random() * 20;
    
    shootingStars.push({
      startFrame,
      duration,
      startX,
      startY,
      angle,
      speed,
      length: 80 + Math.random() * 60 // 尾の長さ
    });
  }
}

/**
 * 瞬き速度の設定を取得
 * @param {string} speed - 'slow', 'normal', 'fast'
 * @returns {number} - 瞬きの基本周波数
 */
export function getTwinkleSpeedMultiplier(speed) {
  switch (speed) {
    case 'slow':
      return 0.5;
    case 'normal':
      return 1.0;
    case 'fast':
      return 2.0;
    default:
      return 1.0;
  }
}

/**
 * 星空エフェクトを描画
 * @param {CanvasRenderingContext2D} ctx - 描画コンテキスト
 * @param {number} width - キャンバス幅
 * @param {number} height - キャンバス高さ
 * @param {number} frameIndex - 現在のフレーム
 * @param {number} loopFrames - ループのフレーム数
 * @param {number} twinkleSpeedMultiplier - 瞬き速度の倍率
 * @param {boolean} enableShootingStar - 流れ星を有効にするか
 */
export function applyStarEffect(
  ctx,
  width,
  height,
  frameIndex,
  loopFrames,
  twinkleSpeedMultiplier,
  enableShootingStar = false
) {
  // ループで完全に繋がるように、進行度を0〜1で計算
  const progress = frameIndex / loopFrames;
  const loopAngle = progress * Math.PI * 2;
  
  // 星を描画
  for (const star of stars) {
    // 瞬きアニメーション（sin波でループ）
    const twinkle = Math.sin(loopAngle * star.twinkleFreq + star.twinklePhase);
    // -1〜1 を 0.3〜1.0 に変換
    const brightness = star.baseBrightness * (0.65 + twinkle * 0.35);
    
    // サイズも少し変化
    const sizeVariation = 1 + twinkle * 0.15;
    const size = star.size * sizeVariation;
    
    // 色と透明度
    const { r, g, b } = star.color;
    const alpha = brightness * twinkleSpeedMultiplier * 0.8;
    
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(1, alpha)})`;
    ctx.shadowBlur = size * 3;
    ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${Math.min(0.8, alpha)})`;
    
    ctx.beginPath();
    ctx.arc(star.x, star.y, size, 0, Math.PI * 2);
    ctx.fill();
  }
  
  // 流れ星を描画
  if (enableShootingStar) {
    ctx.shadowBlur = 0;
    
    for (const ss of shootingStars) {
      // この流れ星が表示されるフレーム範囲を計算
      const relativeFrame = (frameIndex - ss.startFrame + loopFrames) % loopFrames;
      
      if (relativeFrame < ss.duration) {
        // 流れ星の進行度
        const ssProgress = relativeFrame / ss.duration;
        
        // イージング（最初は速く、最後は遅く）
        const easedProgress = 1 - Math.pow(1 - ssProgress, 2);
        
        // 現在位置
        const distance = easedProgress * ss.speed * ss.duration;
        const currentX = ss.startX + Math.cos(ss.angle) * distance;
        const currentY = ss.startY + Math.sin(ss.angle) * distance;
        
        // 尾の開始位置
        const tailLength = ss.length * (1 - ssProgress * 0.5); // 後半で短くなる
        const tailX = currentX - Math.cos(ss.angle) * tailLength;
        const tailY = currentY - Math.sin(ss.angle) * tailLength;
        
        // 透明度（フェードイン・アウト）
        let alpha = 1;
        if (ssProgress < 0.1) {
          alpha = ssProgress / 0.1;
        } else if (ssProgress > 0.7) {
          alpha = (1 - ssProgress) / 0.3;
        }
        
        // グラデーションで流れ星を描画
        const gradient = ctx.createLinearGradient(tailX, tailY, currentX, currentY);
        gradient.addColorStop(0, `rgba(255, 255, 255, 0)`);
        gradient.addColorStop(0.6, `rgba(255, 255, 255, ${alpha * 0.5})`);
        gradient.addColorStop(1, `rgba(255, 255, 255, ${alpha})`);
        
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(currentX, currentY);
        ctx.stroke();
        
        // 先端に明るい点
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(currentX, currentY, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  
  // shadowをリセット
  ctx.shadowBlur = 0;
}
