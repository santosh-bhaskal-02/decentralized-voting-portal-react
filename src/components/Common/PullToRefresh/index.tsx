import React, { useState, useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";

interface PullToRefreshProps {
    onRefresh: () => Promise<void>;
    children: React.ReactNode;
}

const PullToRefresh: React.FC<PullToRefreshProps> = ({ onRefresh, children }) => {
    const [pullDistance, setPullDistance] = useState(0);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const startY = useRef(0);

    const PULL_THRESHOLD = 80;

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const handleTouchStart = (e: TouchEvent) => {
            // Only trigger if we are at the top of the scroll
            if (window.scrollY === 0) {
                startY.current = e.touches[0].pageY;
            } else {
                startY.current = -1;
            }
        };

        const handleTouchMove = (e: TouchEvent) => {
            if (startY.current === -1 || isRefreshing) return;

            const currentY = e.touches[0].pageY;
            const distance = currentY - startY.current;

            if (distance > 0) {
                // Prevent default browser refresh/bounce
                if (e.cancelable) e.preventDefault();

                // Logarithmic resistance for natural feel
                const resistance = 0.5;
                const newDistance = Math.min(distance * resistance, PULL_THRESHOLD + 40);
                setPullDistance(newDistance);
            }
        };

        const handleTouchEnd = async () => {
            if (pullDistance > PULL_THRESHOLD && !isRefreshing) {
                setIsRefreshing(true);
                setPullDistance(PULL_THRESHOLD);

                try {
                    await onRefresh();
                } finally {
                    setIsRefreshing(false);
                    setPullDistance(0);
                }
            } else {
                setPullDistance(0);
            }
            startY.current = -1;
        };

        container.addEventListener("touchstart", handleTouchStart, { passive: false });
        container.addEventListener("touchmove", handleTouchMove, { passive: false });
        container.addEventListener("touchend", handleTouchEnd);

        return () => {
            container.removeEventListener("touchstart", handleTouchStart);
            container.removeEventListener("touchmove", handleTouchMove);
            container.removeEventListener("touchend", handleTouchEnd);
        };
    }, [pullDistance, isRefreshing, onRefresh]);

    return (
        <div ref={containerRef} className="relative w-full h-full min-h-screen">
            {/* Refresh Indicator */}
            <div
                className="absolute left-0 right-0 flex items-center justify-center pointer-events-none transition-all duration-200"
                style={{
                    height: `${pullDistance}px`,
                    opacity: pullDistance / PULL_THRESHOLD,
                    top: 0
                }}
            >
                <div className="bg-white shadow-lg rounded-full p-2 border border-emerald-100 mt-2">
                    <Loader2
                        className={`w-6 h-6 text-emerald-600 ${isRefreshing ? "animate-spin" : ""}`}
                        style={{
                            transform: !isRefreshing ? `rotate(${pullDistance * 2}deg)` : "none"
                        }}
                    />
                </div>
            </div>

            {/* Main Content */}
            <div
                className="transition-transform duration-200 ease-out"
                style={{ transform: `translateY(${pullDistance}px)` }}
            >
                {children}
            </div>
        </div>
    );
};

export default PullToRefresh;
