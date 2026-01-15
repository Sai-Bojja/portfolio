

export const CRTOverlay = () => {
    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 9998,
            overflow: 'hidden',
            mixBlendMode: 'overlay',
        }}>
            {/* Scanlines */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))',
                backgroundSize: '100% 2px, 3px 100%',
                opacity: 0.6,
            }} />

            {/* Flicker Animation Layer */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(16, 185, 129, 0.02)',
                animation: 'flicker 0.15s infinite',
            }} />

            <style>{`
                @keyframes flicker {
                    0% { opacity: 0.01; }
                    50% { opacity: 0.03; }
                    100% { opacity: 0.01; }
                }
            `}</style>
        </div>
    );
};
