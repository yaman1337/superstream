import { wsManager } from './websocket'

const connectionTipLinkMap = new Map<any, string>()

export function startWebSocketServer(port: number = 3002) {
  Bun.serve({
    port,
    fetch(req, server) {
      const url = new URL(req.url)
      
      if (url.pathname === '/ws') {
        const tipLinkId = url.searchParams.get('tipLinkId')
        
        if (!tipLinkId) {
          return new Response('tipLinkId is required', { status: 400 })
        }

        if (server.upgrade(req, { data: { tipLinkId } })) {
          return undefined
        }

        return new Response('WebSocket upgrade failed', { status: 400 })
      }

      return new Response('WebSocket server', { status: 200 })
    },
    websocket: {
      open(ws) {
        const tipLinkId = (ws.data as any)?.tipLinkId
        
        if (tipLinkId) {
          console.log(`WebSocket connected for tip link: ${tipLinkId}`)
          connectionTipLinkMap.set(ws, tipLinkId)
          wsManager.subscribe(tipLinkId, ws)
        }
      },
      message(ws, message) {
        console.log('Received message:', message)
      },
      close(ws, code, message) {
        const tipLinkId = connectionTipLinkMap.get(ws)
        if (tipLinkId) {
          console.log(`WebSocket disconnected for tip link: ${tipLinkId}`)
          wsManager.unsubscribe(tipLinkId, ws)
          connectionTipLinkMap.delete(ws)
        }
      },
    },
  })

  console.log(`🔌 WebSocket server running at ws://localhost:${port}/ws`)
}

export function broadcastTipEvent(tipLinkId: string, tip: any) {
  wsManager.broadcast(tipLinkId, {
    type: 'tip_received',
    data: {
      tip_link_id: tipLinkId,
      tip_id: tip.id,
      sender_username: tip.sender_username,
      amount: tip.amount.toString(),
      message: tip.message,
      created_at: tip.created_at.toISOString(),
    },
  })
}
