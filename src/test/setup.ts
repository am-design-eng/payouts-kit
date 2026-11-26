// Adds readable checks like toBeInTheDocument() and toHaveFocus()
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Remove each test's component from the page before the next test
afterEach(cleanup)
