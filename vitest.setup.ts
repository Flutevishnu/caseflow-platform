import { cleanup } from '@testing-library/react'
import { beforeAll, afterEach, afterAll } from 'vitest'
import { server } from './src/mocks/node'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(async () => {
  cleanup()
  server.resetHandlers()
  await fetch('http://localhost/api/test/reset', { method: 'POST' })
})
afterAll(() => server.close())
