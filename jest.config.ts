import type { Config } from 'jest'
import nextJest from 'next/jest.js'

const createJestConfig = nextJest({ dir: './' })

const config: Config = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    // Tessera's exports map only has an "import" condition, which Jest's CommonJS resolver
    // does not match. Point at the ESM entry; next/jest transforms it (see transpilePackages).
    '^@tessera/ui$': '<rootDir>/node_modules/@tessera/ui/dist/index.js',
  },
}

export default createJestConfig(config)
