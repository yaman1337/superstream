#!/usr/bin/env node

console.log("Testing WebSocket connection...")

const wsUrl = 'ws://localhost:3002/ws?tipLinkId=test-uuid-123'

const ws = new WebSocket(wsUrl)

ws.on('open', () => {
  console.log('✓ WebSocket connection successful!')
  console.log(`  URL: ${wsUrl}`)
  ws.close()
})

ws.on('error', (error) => {
  console.error('✗ WebSocket connection failed:', error.message)
  process.exit(1)
})

ws.on('close', () => {
  console.log('✓ WebSocket closed successfully')
  process.exit(0)
})

setTimeout(() => {
  console.error('✗ Connection timeout')
  process.exit(1)
}, 5000)
