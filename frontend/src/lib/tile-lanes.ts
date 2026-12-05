// Tile column count from the list container width.
// VirtualWorkList and WorkListSkeleton both call this; the thresholds live only here.
export function tileLanes(width: number): number {
  if (width < 520) {
    return 2
  }
  if (width < 780) {
    return 3
  }
  if (width < 1100) {
    return 4
  }
  return 5
}
