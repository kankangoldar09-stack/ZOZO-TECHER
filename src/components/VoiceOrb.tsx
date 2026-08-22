import React, { useEffect, useRef } from 'react';

interface VoiceOrbProps {
  isSpeaking: boolean;
  isListening: boolean;
  isLoading: boolean;
  mood?: 'teaching' | 'strict' | 'furious' | 'proud' | 'motivational';
  angerLevel?: number;
}

export const VoiceOrb: React.FC<VoiceOrbProps> = ({
  isSpeaking,
  isListening,
  isLoading,
  mood = 'strict',
  angerLevel = 50,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    const render = () => {
      time += 0.025;
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;
      const baseRadius = width * 0.40;

      ctx.clearRect(0, 0, width, height);

      // Smooth rhythmic dynamic scaling
      let scalePulse = 0;
      if (isSpeaking) {
        scalePulse = Math.sin(time * 5) * 6 + Math.cos(time * 3.5) * 4;
      } else if (isListening) {
        scalePulse = Math.sin(time * 4) * 4;
      } else if (isLoading) {
        scalePulse = Math.sin(time * 3) * 3;
      } else {
        scalePulse = Math.sin(time * 1.5) * 2; // subtle breathing
      }

      const radius = baseRadius + scalePulse;

      // 1. Draw outer soft concentric acoustic circle rings when active
      if (isSpeaking || isListening) {
        const numRings = 2;
        for (let i = 1; i <= numRings; i++) {
          const ringProgress = (time * 0.8 + (i * 0.5)) % 1;
          const ringRadius = radius + ringProgress * 36;
          const ringAlpha = (1 - ringProgress) * (isSpeaking ? 0.35 : 0.25);

          ctx.save();
          ctx.beginPath();
          ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
          ctx.strokeStyle = isSpeaking
            ? `rgba(90, 140, 245, ${ringAlpha})`
            : `rgba(96, 165, 250, ${ringAlpha})`;
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.restore();
        }
      }

      // 2. Draw the main pure circle with rich mist & sky blue gradients
      ctx.save();
      ctx.beginPath();
      // Perfect geometric circle
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip(); // Clip everything cleanly inside the perfect circle

      // Base gradient inside the circle
      const baseGrad = ctx.createLinearGradient(
        centerX,
        centerY - radius,
        centerX,
        centerY + radius
      );

      if (angerLevel > 75 && isSpeaking) {
        baseGrad.addColorStop(0, '#4f75e3');
        baseGrad.addColorStop(0.25, '#7298f8');
        baseGrad.addColorStop(0.5, '#e2eeff');
        baseGrad.addColorStop(0.78, '#9cbefa');
        baseGrad.addColorStop(1, '#5e87f5');
      } else {
        baseGrad.addColorStop(0, '#4d78e6');
        baseGrad.addColorStop(0.22, '#6b92f2');
        baseGrad.addColorStop(0.48, '#e6f0ff');
        baseGrad.addColorStop(0.75, '#add0fc');
        baseGrad.addColorStop(1, '#759ef7');
      }

      ctx.fillStyle = baseGrad;
      ctx.fill();

      // Swirling organic fluid mist clouds inside the circle
      const swirlSpeed = isSpeaking ? 1.8 : 1.0;
      const swirl1X = centerX + Math.sin(time * swirlSpeed) * (radius * 0.28);
      const swirl1Y = centerY + Math.cos(time * swirlSpeed * 0.8) * (radius * 0.2) - radius * 0.08;

      const innerMist = ctx.createRadialGradient(
        swirl1X,
        swirl1Y,
        radius * 0.05,
        swirl1X,
        swirl1Y,
        radius * 0.85
      );
      innerMist.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      innerMist.addColorStop(0.35, 'rgba(238, 246, 255, 0.75)');
      innerMist.addColorStop(0.7, 'rgba(185, 215, 255, 0.3)');
      innerMist.addColorStop(1, 'rgba(100, 150, 255, 0)');

      ctx.fillStyle = innerMist;
      ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

      // Second ambient light swirl
      const swirl2X = centerX - Math.cos(time * swirlSpeed * 0.7) * (radius * 0.22);
      const swirl2Y = centerY + Math.sin(time * swirlSpeed * 0.9) * (radius * 0.24) + radius * 0.1;

      const secondaryMist = ctx.createRadialGradient(
        swirl2X,
        swirl2Y,
        radius * 0.02,
        swirl2X,
        swirl2Y,
        radius * 0.7
      );
      secondaryMist.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
      secondaryMist.addColorStop(0.4, 'rgba(210, 230, 255, 0.35)');
      secondaryMist.addColorStop(1, 'rgba(120, 170, 255, 0)');

      ctx.fillStyle = secondaryMist;
      ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);

      // Top delicate crescent highlight
      ctx.beginPath();
      ctx.ellipse(
        centerX + Math.sin(time * 0.8) * 10,
        centerY - radius * 0.42,
        radius * 0.65,
        radius * 0.26,
        Math.sin(time * 0.4) * 0.05,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fill();

      // Subtle bottom depth curve
      ctx.beginPath();
      ctx.ellipse(
        centerX,
        centerY + radius * 0.55,
        radius * 0.75,
        radius * 0.3,
        0,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = 'rgba(60, 100, 220, 0.18)';
      ctx.fill();

      // Pristine internal glass rim
      ctx.restore();

      // Draw subtle clean outer rim stroke for perfect spherical finish
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Outer delicate shadow ring
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius + 0.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(70, 120, 230, 0.15)';
      ctx.lineWidth = 1.0;
      ctx.stroke();
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isSpeaking, isListening, isLoading, mood, angerLevel]);

  return (
    <div className="relative flex items-center justify-center w-64 sm:w-80 md:w-88 aspect-square mx-auto select-none">
      {/* Soft circular atmospheric backdrop glow */}
      <div
        className={`absolute inset-4 rounded-full blur-3xl transition-all duration-700 pointer-events-none ${
          isSpeaking
            ? 'bg-blue-400/45 scale-110'
            : isListening
            ? 'bg-blue-500/50 scale-105'
            : isLoading
            ? 'bg-blue-300/35 scale-100'
            : 'bg-blue-300/25 scale-95'
        }`}
      />

      {/* Perfectly rounded canvas container */}
      <div className="relative z-10 w-full h-full rounded-full p-2 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={500}
          height={500}
          className="w-full h-full rounded-full object-contain cursor-pointer select-none drop-shadow-md transition-transform duration-300 active:scale-95"
          style={{ touchAction: 'none' }}
        />
      </div>
    </div>
  );
};
