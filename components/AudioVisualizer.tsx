
import React, { useRef, useEffect } from 'react';

interface AudioVisualizerProps {
  analyserNode: AnalyserNode | null;
}

const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ analyserNode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !analyserNode) return;

    const canvasCtx = canvas.getContext('2d');
    if (!canvasCtx) return;

    const bufferLength = analyserNode.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    let animationFrameId: number;

    const draw = () => {
      animationFrameId = requestAnimationFrame(draw);
      analyserNode.getByteFrequencyData(dataArray);

      canvasCtx.fillStyle = 'rgb(31, 41, 55)';
      canvasCtx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;

      // Draw FFT Spectrum
      for (let i = 0; i < bufferLength; i++) {
        const barHeight = dataArray[i];
        const gradient = canvasCtx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
        gradient.addColorStop(0, '#10B981');
        gradient.addColorStop(1, '#34D399');
        canvasCtx.fillStyle = gradient;
        canvasCtx.fillRect(x, canvas.height - barHeight / 2, barWidth, barHeight / 2);
        x += barWidth + 1;
      }

      // Draw reference line
      drawCurve(canvasCtx, canvas.width, canvas.height, '#4B5563', [0.6, 0.5, 0.4, 0.55, 0.45, 0.3, 0.2]);
    };

    const drawCurve = (ctx: CanvasRenderingContext2D, w: number, h: number, color: string, points: number[]) => {
      ctx.lineWidth = 2;
      ctx.strokeStyle = color;
      ctx.beginPath();
      const sliceWidth = w * 1.0 / (points.length - 1);
      let x = 0;
      ctx.moveTo(x, h - points[0] * h);
      for(const p of points){
        ctx.lineTo(x, h - p * h);
        x += sliceWidth;
      }
      ctx.stroke();
    }

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [analyserNode]);

  return <canvas ref={canvasRef} width="340" height="100" className="rounded-lg shadow-inner border border-gray-700" />;
};

export default AudioVisualizer;
