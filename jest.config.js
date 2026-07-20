/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        tsconfig: {
          strict: true,
          esModuleInterop: true,
          allowSyntheticDefaultImports: true,
        },
      },
    ],
  },
  testMatch: ['**/__tests__/**/*.ts', '**/*.test.ts', '**/*.spec.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  moduleNameMapper: {
    '^@nexus/core$': '<rootDir>/packages/core/src/index.ts',
    '^@nexus/shared$': '<rootDir>/packages/shared/src/index.ts',
    '^@nexus/config$': '<rootDir>/packages/config/src/index.ts',
    '^@nexus/theme$': '<rootDir>/packages/theme/src/index.ts',
    '^@nexus/ui$': '<rootDir>/packages/ui/src/index.ts',
    '^@nexus/editor$': '<rootDir>/packages/editor/src/index.ts',
    '^@nexus/workspace$': '<rootDir>/packages/workspace/src/index.ts',
    '^@nexus/terminal$': '<rootDir>/packages/terminal/src/index.ts',
    '^@nexus/git$': '<rootDir>/packages/git/src/index.ts',
    '^@nexus/debugger$': '<rootDir>/packages/debugger/src/index.ts',
    '^@nexus/ai$': '<rootDir>/packages/ai/src/index.ts',
    '^@nexus/plugins$': '<rootDir>/packages/plugins/src/index.ts',
    '^@nexus/services$': '<rootDir>/packages/services/src/index.ts',
    '^@nexus/assets$': '<rootDir>/packages/assets/src/index.ts',
  },
  collectCoverageFrom: [
    'packages/*/src/**/*.ts',
    'apps/*/src/**/*.ts',
    '!**/node_modules/**',
    '!**/dist/**',
    '!**/*.d.ts',
    '!**/index.ts',
  ],
  coverageReporters: ['text', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 60,
      functions: 60,
      lines: 60,
      statements: 60,
    },
  },
  verbose: true,
  passWithNoTests: true,
};
