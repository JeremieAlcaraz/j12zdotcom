import { useState } from 'react'
import { DISCOVERY_CALL_URL, type ShopNeed } from '@features/shop/content/shopLanding'

export const ShopNeedPicker = ({ needs }: { needs: ShopNeed[] }) => {
  const [selectedId, setSelectedId] = useState(needs[0]?.id)
  const selected = needs.find((need) => need.id === selectedId)

  if (!selected) return null

  return (
    <>
      <div className="shop-landing__phrases" role="group" aria-label="Choisis ta phrase">
        {needs.map((need) => (
          <button
            key={need.id}
            type="button"
            className="shop-landing__phrase"
            aria-pressed={need.id === selected.id}
            onClick={() => setSelectedId(need.id)}
          >
            {need.phrase}
          </button>
        ))}
      </div>
      <div className="shop-landing__answer">
        <div aria-live="polite" aria-atomic="true">
          <h3>
            <a href={selected.href}>{selected.offer}</a>
          </h3>
          <p>{selected.description}</p>
          <p className="shop-landing__answer-price">{selected.price}</p>
        </div>
        <a className="shop-landing__button" href={DISCOVERY_CALL_URL} target="_blank" rel="noopener noreferrer">
          On en parle 20 minutes
        </a>
      </div>
    </>
  )
}

export default ShopNeedPicker
