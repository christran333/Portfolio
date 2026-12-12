import { useCallback, useState } from 'react'

/** A Stageshow demo plays its script until the visitor acts on it; from then on the visitor's state is drawn instead
 * (Stage's `controlled` prop) and the script stops. `take(s, patch)` is called from a click handler with the state the
 * scene was drawn from, so taking over starts exactly where the script was. `replay()` hands control back. */
export function useTakeover<S extends object>() {
  const [manual, setManual] = useState<S | null>(null)
  const take = useCallback((s: S, patch: Partial<S>) => setManual(m => ({ ...(m ?? s), ...patch })), [])
  const replay = useCallback(() => setManual(null), [])
  return { manual, take, replay }
}
