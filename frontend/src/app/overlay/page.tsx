"use client";

import { useEffect, useState, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";

interface TipMessage {
  tip_id: number;
  sender_username: string;
  amount: string;
  message: string | null;
  created_at: string;
}

interface OverlayTip extends TipMessage {
  id: number;
  visible: boolean;
}

interface ConfettiParticle {
  id: number;
  x: number;
  y: number;
  color: string;
  rotation: number;
  velocity: { x: number; y: number };
}

function OverlayContent() {
  const searchParams = useSearchParams();
  const tipLinkId = searchParams.get("tipLinkId");

  const [tips, setTips] = useState<OverlayTip[]>([]);
  const [connected, setConnected] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiParticle[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const tipCounterRef = useRef(0);
  const confettiCounterRef = useRef(0);

  const triggerConfetti = useCallback(() => {
    const colors = [
      '#fbbf24', '#f87171', '#38bdf8', '#a3e635', '#f472b6', '#c084fc'
    ];
    
    const newParticles: ConfettiParticle[] = [];
    
    for (let i = 0; i < 60; i++) {
      const angle = (Math.random() * Math.PI * 2);
      const velocity = Math.random() * 8 + 4;
      
      newParticles.push({
        id: confettiCounterRef.current++,
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        velocity: {
          x: Math.cos(angle) * velocity,
          y: Math.sin(angle) * velocity - 5,
        },
      });
    }
    
    setConfetti((prev) => [...prev, ...newParticles]);
    
    setTimeout(() => {
      setConfetti((prev) => prev.filter((p) => !newParticles.find((np) => np.id === p.id)));
    }, 3000);
  }, []);

  const handleNewTip = useCallback((tipData: TipMessage) => {
    triggerConfetti();
    
    const newTip: OverlayTip = {
      ...tipData,
      id: tipCounterRef.current++,
      visible: false,
    };

    setTips((prevTips) => [...prevTips, newTip]);

    setTimeout(() => {
      setTips((prevTips) =>
        prevTips.map((tip) =>
          tip.id === newTip.id ? { ...tip, visible: true } : tip
        )
      );
    }, 100);

    setTimeout(() => {
      setTips((prevTips) =>
        prevTips.filter((tip) => tip.id !== newTip.id)
      );
    }, 8000);
  }, [triggerConfetti]);

  useEffect(() => {
    const interval = setInterval(() => {
      setConfetti((prev) => {
        return prev.map((particle) => ({
          ...particle,
          x: particle.x + particle.velocity.x,
          y: particle.y + particle.velocity.y,
          velocity: {
            x: particle.velocity.x * 0.96,
            y: particle.velocity.y * 0.96 + 0.2,
          },
          rotation: particle.rotation + 10,
        }));
      });
    }, 16);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!tipLinkId) {
      console.error("tipLinkId is required");
      return;
    }

    const wsUrl = `${process.env.NEXT_PUBLIC_WS_URL}?tipLinkId=${tipLinkId}`;
    
    function connect() {
      console.log("Connecting to WebSocket:", wsUrl);
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        console.log("WebSocket connected");
        setConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === "tip_received") {
            handleNewTip(message.data);
          }
        } catch (error) {
          console.error("Error parsing message:", error);
        }
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
        setConnected(false);
      };

      ws.onclose = () => {
        console.log("WebSocket disconnected, reconnecting in 3s...");
        setConnected(false);
        setTimeout(connect, 3000);
      };

      wsRef.current = ws;
    }

    connect();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [tipLinkId, handleNewTip]);

  if (!tipLinkId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black/50 p-4">
        <div className="rounded-lg border-2 border-red-500 bg-red-900/90 p-6 text-white backdrop-blur-sm">
          <p className="font-bold">Error</p>
          <p className="text-sm">tipLinkId parameter is required</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-transparent">
      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-lg bg-black/70 px-3 py-2 backdrop-blur-sm">
        <div className={`h-2 w-2 rounded-full ${connected ? "bg-green-500" : "bg-red-500"}`} />
        <span className="text-xs font-bold text-white">
          {connected ? "Live" : "Connecting..."}
        </span>
      </div>

      {confetti.map((particle) => (
        <div
          key={particle.id}
          className="fixed z-20 pointer-events-none"
          style={{
            left: `${particle.x}px`,
            top: `${particle.y}px`,
            width: '10px',
            height: '10px',
            backgroundColor: particle.color,
            transform: `rotate(${particle.rotation}deg)`,
            opacity: Math.max(0, 1 - particle.y / window.innerHeight),
          }}
        />
      ))}

      {tips.map((tip, index) => (
        <div
          key={tip.id}
          className={`fixed right-8 z-10 max-w-md ${
            tip.visible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-full"
          }`}
          style={{
            bottom: `${15 + index * 22}%`,
            transition: "all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        >
          <div className="overflow-hidden rounded-lg border-2 border-yellow-400 bg-gradient-to-br from-yellow-500/95 to-orange-500/95 p-6 text-white shadow-[8px_8px_0px_0px_rgba(250,204,21,1)] backdrop-blur-sm transform hover:scale-105 transition-transform">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-2xl font-black">{tip.sender_username}</span>
              <span className="rounded-full bg-white px-4 py-2 text-lg font-black text-yellow-600 shadow-sm">
                ${Number(tip.amount) / 1_000_000}
              </span>
            </div>
            {tip.message && (
              <p className="mt-3 text-base font-medium leading-relaxed">
                {tip.message}
              </p>
            )}
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/30">
              <div
                className="h-full bg-white"
                style={{
                  animation: "progress 8s linear forwards",
                }}
              />
            </div>
          </div>
        </div>
      ))}

      <style jsx global>{`
        @keyframes progress {
          0% {
            width: 100%;
          }
          100% {
            width: 0%;
          }
        }

        @keyframes confetti-fall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

export default function OverlayPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-black/50 p-4">
        <div className="rounded-lg border-2 border-blue-500 bg-blue-900/90 p-6 text-white backdrop-blur-sm">
          <p className="font-bold">Loading...</p>
        </div>
      </div>
    }>
      <OverlayContent />
    </Suspense>
  );
}
