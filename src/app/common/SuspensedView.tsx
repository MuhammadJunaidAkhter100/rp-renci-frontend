import Loading from 'app/components/Loading'
import { FC, ReactNode, Suspense } from 'react'

// Wrapper for lazy-loading
const SuspensedView: FC<{
  children?: ReactNode
}> = ({ children }) => {
  // TopBarProgress.config({
  //   barThickness: 4,
  //   shadowBlur: 5,
  // })
  return <Suspense fallback={<Loading />}>{children}</Suspense>
}

export default SuspensedView
