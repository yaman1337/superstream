type WebSocketMessage = {
  type: 'tip_received'
  data: {
    tip_link_id: string
    tip_id: number
    sender_username: string
    amount: string
    message: string | null
    created_at: string
  }
}

type Subscription = {
  tipLinkId: string
  ws: any
}

class WebSocketManager {
  private subscriptions: Map<string, Set<any>> = new Map()

  subscribe(tipLinkId: string, ws: any) {
    if (!this.subscriptions.has(tipLinkId)) {
      this.subscriptions.set(tipLinkId, new Set())
    }
    this.subscriptions.get(tipLinkId)?.add(ws)
  }

  unsubscribe(tipLinkId: string, ws: any) {
    const set = this.subscriptions.get(tipLinkId)
    if (set) {
      set.delete(ws)
      if (set.size === 0) {
        this.subscriptions.delete(tipLinkId)
      }
    }
  }

  broadcast(tipLinkId: string, message: WebSocketMessage) {
    const subscribers = this.subscriptions.get(tipLinkId)
    if (subscribers) {
      const messageStr = JSON.stringify(message)
      subscribers.forEach((ws) => {
        try {
          if (ws.readyState === 1) { // WebSocket.OPEN
            ws.send(messageStr)
          } else {
            this.unsubscribe(tipLinkId, ws)
          }
        } catch (error) {
          console.error('Error sending WebSocket message:', error)
          this.unsubscribe(tipLinkId, ws)
        }
      })
    }
  }
}

export const wsManager = new WebSocketManager()
