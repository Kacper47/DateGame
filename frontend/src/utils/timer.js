/** Game times with hundredths: 8450 -> "8.45 s", 83450 -> "1:23.45". */
export function formatDuration(ms) {
  const hundredths = Math.floor(ms / 10);
  const seconds = Math.floor(hundredths / 100);
  const fraction = String(hundredths % 100).padStart(2, '0');
  if (seconds < 60) {
    return `${seconds}.${fraction} s`;
  }
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}.${fraction}`;
}
