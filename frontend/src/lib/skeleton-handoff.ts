// The opening screen and the home list each wait 150 ms before showing a
// skeleton. When the opening skeleton is on screen and hands off to home,
// that second wait blanks the content area. Home consumes the flag once and
// skips only its own first wait of this instance. Retry after an error and
// reload after catalog.reset() keep the default delay. Every other list
// keeps it too. The flag is set when RevealAfter shows the opening slot,
// not when OpeningScreen mounts.
let openingShown = false
let homeDelay: number | null = null

export function markOpeningShown(): void {
  openingShown = true
}

export function finishOpening(home: boolean): void {
  homeDelay = openingShown && home ? 0 : null
  openingShown = false
}

export function consumeHomeRevealDelay(): number {
  const delay = homeDelay ?? 150
  homeDelay = null
  return delay
}
