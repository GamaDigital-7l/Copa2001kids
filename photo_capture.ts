'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Camera, Upload, X, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PhotoCaptureProps {
  onPhotoCapture: (file: File) => void;
  currentPhoto?: File | null;
  className?: string;
}

export function PhotoCapture({ onPhotoCapture, currentPhoto, className }: PhotoCaptureProps) {
  const [isCapturing, setIsCapturing] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCapturing(false);
    setError(null);
  }, [stream]);

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        }
      });
      
      setStream(mediaStream);
      setIsCapturing(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error('Erro ao acessar câmera:', err);
      setError('Não foi possível acessar a câmera. Verifique as permissões do navegador.');
    }
  }, []);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return;
    
    // Configurar dimensões do canvas
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Desenhar frame do vídeo no canvas
    ctx.drawImage(video, 0, 0);
    
    // Converter para blob e criar arquivo
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `foto_${Date.now()}.jpg`, { 
          type: 'image/jpeg' 
        });
        onPhotoCapture(file);
        stopCamera();
      }
    }, 'image/jpeg', 0.9);
  }, [onPhotoCapture, stopCamera]);

  const handleFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Por favor, selecione apenas arquivos de imagem.');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      setError('A imagem deve ter no máximo 5MB.');
      return;
    }
    
    setError(null);
    onPhotoCapture(file);
  }, [onPhotoCapture]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const removePhoto = useCallback(() => {
    onPhotoCapture(null as any);
  }, [onPhotoCapture]);

  // Cleanup ao desmontar componente
  React.useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return (
    <div className={cn("w-full", className)}>
      <div className="space-y-4">
        {/* Preview da foto atual */}
        {currentPhoto && !isCapturing && (
          <div className="relative w-full max-w-xs mx-auto">
            <div className="aspect-[4/3] rounded-lg overflow-hidden border-2 border-gray-200">
              <img
                src={URL.createObjectURL(currentPhoto)}
                alt="Foto do atleta"
                className="w-full h-full object-cover"
              />
            </div>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="absolute -top-2 -right-2 rounded-full w-8 h-8 p-0"
              onClick={removePhoto}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Interface da câmera */}
        {isCapturing && (
          <div className="space-y-4">
            <div className="relative w-full max-w-sm mx-auto">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full aspect-[4/3] rounded-lg bg-gray-100 object-cover"
              />
              <div className="absolute inset-0 rounded-lg border-2 border-dashed border-blue-400 pointer-events-none" />
            </div>
            
            <div className="flex gap-2 justify-center">
              <Button
                type="button"
                onClick={capturePhoto}
                className="flex-1 max-w-xs"
              >
                <Camera className="w-4 h-4 mr-2" />
                Capturar Foto
              </Button>
              
              <Button
                type="button"
                variant="outline"
                onClick={stopCamera}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Botões de ação quando não há foto */}
        {!currentPhoto && !isCapturing && (
          <div className="space-y-3">
            {/* Área de drop */}
            <div
              className={cn(
                "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
                dragOver ? "border-blue-400 bg-blue-50" : "border-gray-300",
                "hover:border-gray-400"
              )}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm text-gray-600 mb-2">
                Arraste uma foto aqui ou clique para selecionar
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                Selecionar Arquivo
              </Button>
            </div>

            {/* Botão da câmera */}
            <div className="flex justify-center">
              <Button
                type="button"
                onClick={startCamera}
                variant="outline"
                className="w-full max-w-xs"
              >
                <Camera className="w-4 h-4 mr-2" />
                Usar Câmera
              </Button>
            </div>
          </div>
        )}

        {/* Mensagem de erro */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
            {error.includes('câmera') && (
              <p className="text-xs text-red-500 mt-1">
                Dica: Você pode fazer upload de uma foto já existente.
              </p>
            )}
          </div>
        )}

        {/* Canvas oculto para captura */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}