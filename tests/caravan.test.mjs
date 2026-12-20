import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

// The cart can be scrubbed or replayed in either direction. Lost cargo is never sold.
const delivery = runInNewContext(readFileSync('dist/ember.js', 'utf8') + ';emberShipment')
for (const attack of [false, true]) {
  test(
    attack
      ? 'The attack delays the cart and removes two ore'
      : 'The full shipment arrives on a safe trip',
    () => {
      const duration = attack ? 10 : 8
      for (let i = 0; i <= duration * 10; i++) {
        const t = i / 10
        const state = delivery(attack, t)
        assert.equal(state.lost + state.cargo + state.delivered, 4)
        assert.equal(state.lost, attack && t >= 4 ? 2 : 0)
        assert.equal(state.delivered, t < duration ? 0 : attack ? 2 : 4)
        assert.equal(state.progress === 1, t === duration)
        if (attack && t >= 4 && t <= 6) assert.equal(state.progress, 0.5)
      }
      assert.equal(delivery(attack, 0).cargo, 4)
    },
  )
}
