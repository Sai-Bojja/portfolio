import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export const CursorFollower = () => {
    const cursorX = useMotionValue(-100);
    const cursorY = useMotionValue(-100);

    // Smooth spring physics for "hardware" feel
    const springConfig = { damping: 25, stiffness: 300 };
    const cursorXSpring = useSpring(cursorX, springConfig);
    const cursorYSpring = useSpring(cursorY, springConfig);

    const [isHovering, setIsHovering] = useState(false);

    useEffect(() => {
        const moveCursor = (e: MouseEvent) => {
            cursorX.set(e.clientX - 16); // Center the 32px cursor
            cursorY.set(e.clientY - 16);
        };

        const handleMouseOver = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (target.tagName === 'BUTTON' || target.tagName === 'A' || target.closest('button') || target.closest('a') || target.classList.contains('interactive')) {
                setIsHovering(true);
            } else {
                setIsHovering(false);
            }
        };

        window.addEventListener('mousemove', moveCursor);
        window.addEventListener('mouseover', handleMouseOver);

        return () => {
            window.removeEventListener('mousemove', moveCursor);
            window.removeEventListener('mouseover', handleMouseOver);
        };
    }, [cursorX, cursorY]);

    return (
        <motion.div
            style={{
                x: cursorXSpring,
                y: cursorYSpring,
                position: 'fixed',
                top: 0,
                left: 0,
                pointerEvents: 'none',
                zIndex: 9999,
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            {/* Outer Ring */}
            <motion.div
                animate={{
                    scale: isHovering ? 1.5 : 1,
                    opacity: isHovering ? 1 : 0.5,
                    borderColor: isHovering ? '#06b6d4' : '#10b981' // Cyan on hover, Green default
                }}
                style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    border: '1px solid currentColor',
                    position: 'absolute',
                }}
            />

            {/* Crosshair Center */}
            <motion.div
                animate={{
                    opacity: isHovering ? 0 : 1 // Hide crosshair on hover for cleaner look? Or keep it? Let's keep distinct.
                }}
                style={{
                    width: 4,
                    height: 4,
                    background: '#10b981',
                    borderRadius: '50%',
                }}
            />

            {/* Crosshair Lines */}
            <div style={{ position: 'absolute', width: '100%', height: '1px', background: 'rgba(16, 185, 129, 0.3)', transform: 'scaleX(0.5)' }} />
            <div style={{ position: 'absolute', width: '1px', height: '100%', background: 'rgba(16, 185, 129, 0.3)', transform: 'scaleY(0.5)' }} />

        </motion.div>
    );
};
