import { useEffect, useRef, useState } from 'react';

export const NeuralBackground = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const mouseRef = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePos({ x: e.clientX, y: e.clientY });
            mouseRef.current = { x: e.clientX, y: e.clientY };
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = window.innerWidth;
        let height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;

        const particles: {
            x: number;
            y: number;
            vx: number;
            vy: number;
            size: number;
            color: string;
        }[] = [];

        const particleCount = 80;
        const connectionDistance = 180;
        const mouseRadius = 200;

        // Initialize particles with random depth (size/opacity)
        for (let i = 0; i < particleCount; i++) {
            const depth = Math.random(); // 0 to 1
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                size: Math.random() * 2 + 1,
                color: `rgba(16, 185, 129, ${0.1 + depth * 0.4})` // Brighter if "closer" (technically using opacity for depth feel)
            });
        }

        let time = 0;

        const animate = () => {
            time += 0.01;
            ctx.clearRect(0, 0, width, height);

            // Subtle background pulse
            ctx.fillStyle = `rgba(5, 10, 16, ${0.1 + Math.sin(time) * 0.05})`;
            ctx.fillRect(0, 0, width, height);

            particles.forEach((p, i) => {
                // Mouse interaction physics
                const dx = p.x - mouseRef.current.x;
                const dy = p.y - mouseRef.current.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                // Repulsion force if close to mouse
                if (dist < mouseRadius) {
                    const forceDirectionX = dx / dist;
                    const forceDirectionY = dy / dist;
                    const force = (mouseRadius - dist) / mouseRadius; // Stronger when closer
                    const repulsionStrength = 2; // Adjustable power
                    p.vx += forceDirectionX * force * 0.05 * repulsionStrength;
                    p.vy += forceDirectionY * force * 0.05 * repulsionStrength;
                }

                // Drag/Friction to prevent infinite acceleration
                p.vx *= 0.99;
                p.vy *= 0.99;

                // Move
                p.x += p.vx;
                p.y += p.vy;

                // Boundary bounce
                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;

                // Draw Particle
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();

                // Connections
                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const pdx = p.x - p2.x;
                    const pdy = p.y - p2.y;
                    const pdist = Math.sqrt(pdx * pdx + pdy * pdy);

                    if (pdist < connectionDistance) {
                        ctx.strokeStyle = `rgba(16, 185, 129, ${0.15 * (1 - pdist / connectionDistance)})`;
                        ctx.lineWidth = 0.5;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.stroke();
                    }
                }
            });

            requestAnimationFrame(animate);
        };

        const animationId = requestAnimationFrame(animate);

        const handleResize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        };

        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationId);
        };
    }, []);

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none', background: '#050a10' }}>
            <canvas ref={canvasRef} style={{ display: 'block' }} />
            {/* Spotlight Overlay - adjusted to be more subtle since particles are active */}
            <div
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: `radial-gradient(800px circle at ${mousePos.x}px ${mousePos.y}px, rgba(16, 185, 129, 0.03), transparent 50%)`,
                    pointerEvents: 'none'
                }}
            />
        </div>
    );
};
