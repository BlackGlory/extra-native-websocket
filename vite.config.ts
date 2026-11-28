import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    tsconfigPaths: true
  }
, test: {
    environment: 'jsdom'
  , maxWorkers: 1
  , isolate: false
  }
})
