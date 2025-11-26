import { applyStarEffect, initStars, initShootingStars, getTwinkleSpeedMultiplier } from './effect_stars.js';
import { exportFramesAsZip } from './utils.js';

// DOM要素
const loopSecondsInput = document.getElementById('loopSeconds');
const fpsSelect = document.getElementById('fpsSelect');
const starAmountInput = document.getElementById('starAmount');
const starAmountValue = document.getElementById('starAmountValue');
const starSizeInput = document.getElementById('starSize');
const starSizeValue = document.getElementById('starSizeValue');
const twinkleSpeedSelect = document.getElementById('twinkleSpeed');
const starColorSelect = document.getElementById('starColor');
const shootingStarEnabled = document.getElementById('shootingStarEnabled');
const shootingStarFreqSelect = document.getElementById('shootingStarFreq');
const startButton = document.getElementById('startButton');
const canvas = document.getElementById('previewCanvas');
const ctx = canvas.getContext('2d');
const playButton = document.getElementById('playPreview');
const stopButton = document.getElementById('stopPreview');

let previewTimer = null;

// プレビューサイズ（16:9で見やすいサイズ）
const PREVIEW_W = 853;
const PREVIEW_H = 480;

// 出力サイズ（フルHD固定）
const OUTPUT_W = 1920;
const OUTPUT_H = 1080;

// 星の数スライダー連動
starAmountInput.addEventListener('input', () => {
  starAmountValue.textContent = starAmountInput.value;
  initPreview();
});

// 星の大きさスライダー連動
starSizeInput.addEventListener('input', () => {
  starSizeValue.textContent = starSizeInput.value;
  initPreview();
});

// 各種設定変更時に再初期化
twinkleSpeedSelect.addEventListener('change', initPreview);
starColorSelect.addEventListener('change', initPreview);
shootingStarEnabled.addEventListener('change', initPreview);
shootingStarFreqSelect.addEventListener('change', initPreview);

/**
 * 現在の設定を取得
 */
function getSettings() {
  const fps = parseInt(fpsSelect.value);
  const sec = parseFloat(loopSecondsInput.value);
  const loopFrames = Math.round(sec * fps);
  const count = parseInt(starAmountInput.value);
  const sizeMultiplier = parseFloat(starSizeInput.value);
  const twinkleSpeed = twinkleSpeedSelect.value;
  const colorMode = starColorSelect.value;
  const enableShooting = shootingStarEnabled.checked;
  const shootingFreq = shootingStarFreqSelect.value;
  
  return {
    fps,
    sec,
    loopFrames,
    count,
    sizeMultiplier,
    twinkleSpeed,
    colorMode,
    enableShooting,
    shootingFreq
  };
}

/**
 * プレビュー描画
 */
function drawPreview(frame, loopFrames, twinkleSpeedMultiplier, enableShooting) {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, PREVIEW_W, PREVIEW_H);

  ctx.save();
  ctx.scale(PREVIEW_W / OUTPUT_W, PREVIEW_H / OUTPUT_H);

  applyStarEffect(ctx, OUTPUT_W, OUTPUT_H, frame, loopFrames, twinkleSpeedMultiplier, enableShooting);

  ctx.restore();
}

/**
 * プレビュー再生
 */
function startPreview(fps, loopFrames, twinkleSpeedMultiplier, enableShooting) {
  if (previewTimer) clearInterval(previewTimer);
  let frame = 0;
  previewTimer = setInterval(() => {
    drawPreview(frame % loopFrames, loopFrames, twinkleSpeedMultiplier, enableShooting);
    frame++;
  }, 1000 / fps);

  playButton.disabled = true;
  stopButton.disabled = false;
}

/**
 * プレビュー停止
 */
function stopPreview() {
  clearInterval(previewTimer);
  previewTimer = null;
  playButton.disabled = false;
  stopButton.disabled = true;
}

/**
 * プレビュー初期化（すべての設定変更時に呼ぶ）
 */
function initPreview() {
  const settings = getSettings();
  const twinkleSpeedMultiplier = getTwinkleSpeedMultiplier(settings.twinkleSpeed);

  // 星を初期化
  initStars(OUTPUT_W, OUTPUT_H, settings.count, settings.loopFrames, settings.colorMode, settings.sizeMultiplier);
  
  // 流れ星を初期化
  if (settings.enableShooting) {
    initShootingStars(OUTPUT_W, OUTPUT_H, settings.loopFrames, settings.shootingFreq);
  }

  drawPreview(0, settings.loopFrames, twinkleSpeedMultiplier, settings.enableShooting);
  startPreview(settings.fps, settings.loopFrames, twinkleSpeedMultiplier, settings.enableShooting);
}

/**
 * 連番PNG書き出し
 */
startButton.addEventListener('click', async () => {
  const settings = getSettings();
  const twinkleSpeedMultiplier = getTwinkleSpeedMultiplier(settings.twinkleSpeed);

  // 星を再初期化（生成時も同じ状態にする）
  initStars(OUTPUT_W, OUTPUT_H, settings.count, settings.loopFrames, settings.colorMode, settings.sizeMultiplier);
  
  if (settings.enableShooting) {
    initShootingStars(OUTPUT_W, OUTPUT_H, settings.loopFrames, settings.shootingFreq);
  }

  startButton.disabled = true;
  startButton.textContent = '生成中…（0%）';

  const offscreen = new OffscreenCanvas(OUTPUT_W, OUTPUT_H);
  const offCtx = offscreen.getContext('2d');
  const frames = [];

  for (let i = 0; i < settings.loopFrames; i++) {
    offCtx.clearRect(0, 0, OUTPUT_W, OUTPUT_H);
    applyStarEffect(offCtx, OUTPUT_W, OUTPUT_H, i, settings.loopFrames, twinkleSpeedMultiplier, settings.enableShooting);

    const blob = await offscreen.convertToBlob({ type: 'image/png' });
    frames.push({ blob, index: i });

    // 進捗表示
    const progress = Math.round((i + 1) / settings.loopFrames * 100);
    startButton.textContent = `生成中…(${progress}%)`;
  }

  await exportFramesAsZip(frames, settings.loopFrames, settings.fps, 'starry_sky');

  startButton.disabled = false;
  startButton.textContent = '⭐ 星空オーバーレイ連番を書き出す';
});

// 各種コントロール
playButton.onclick = initPreview;
stopButton.onclick = stopPreview;
loopSecondsInput.onchange = initPreview;
fpsSelect.onchange = initPreview;

// ページ読み込み時に即プレビュー開始
initPreview();
