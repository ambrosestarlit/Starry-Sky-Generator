const JSZip = window.JSZip;

/**
 * フレームをZIPファイルとして書き出し
 * @param {Array} frames - {blob, index} の配列
 * @param {number} frameCount - フレーム数
 * @param {number} fps - FPS
 * @param {string} prefix - ファイル名のプレフィックス
 */
export async function exportFramesAsZip(frames, frameCount, fps, prefix = 'starry_sky') {
  const zip = new JSZip();
  const folderName = `${prefix}_${frameCount}f_${fps}fps`;
  const folder = zip.folder(folderName);

  for (const { blob, index } of frames) {
    const name = `${prefix}_${String(index).padStart(4, '0')}.png`;
    folder.file(name, blob);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${folderName}.zip`;
  a.click();
  URL.revokeObjectURL(url);
}
