import { useEffect, useRef } from 'react'
import { CuratorCat, type CuratorCatHandle } from '@features/shop/ui/CuratorCat'
import { subscribeCatMessage } from '@features/shop/lib/catBus'

export const CuratorCatIsland = () => {
  const catRef = useRef<CuratorCatHandle>(null)

  useEffect(() => {
    return subscribeCatMessage(
      (detail) => {
        catRef.current?.showMessage(detail.msg, detail.durationMs ?? 0)
      },
      () => {
        catRef.current?.clearMessage()
      }
    )
  }, [])

  return <CuratorCat ref={catRef} />
}

export default CuratorCatIsland
