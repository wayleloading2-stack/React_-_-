import { useEffect, useState } from 'react'
import type { AxiosResponse } from 'axios'
import { api, errorText } from './api'
import type { RequestState } from './types'

export function useQuery<T>(path: string) {
  const [state, setState] = useState<RequestState<T>>({ status: 'loading' })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setState({ status: 'loading' })
    api.get<T>(path, { signal: controller.signal })
      .then(response => setState({ status: 'data', data: response.data }))
      .catch(error => {
        if (!controller.signal.aborted) setState({ status: 'error', error: errorText(error) })
      })
    return () => controller.abort()
  }, [path, version])

  return { state, reload: () => setVersion(n => n + 1) }
}

export function useAction<T>() {
  const [state, setState] = useState<RequestState<T>>({ status: 'idle' })

  async function run(request: () => Promise<AxiosResponse<T>>) {
    setState({ status: 'loading' })
    try {
      const response = await request()
      setState({ status: 'data', data: response.data })
      return response.data
    } catch (error) {
      setState({ status: 'error', error: errorText(error) })
    }
  }

  return { state, run }
}
