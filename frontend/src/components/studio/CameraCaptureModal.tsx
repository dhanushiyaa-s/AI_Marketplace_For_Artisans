import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, RefreshCw, Check, X, AlertCircle, UploadCloud } from 'lucide-react';
import { Button } from '../ui/Button';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPhotoCaptured: (file: File) => void;
  onFallbackToUpload?: () => void;
  t: any;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  onClose,
  onPhotoCaptured,
  onFallbackToUpload,
  t,
}) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedBlobUrl, setCapturedBlobUrl] = useState<string | null>(null);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stopTracks = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  }, [stream]);

  const startCamera = useCallback(async () => {
    setIsInitializing(true);
    setCameraError(null);
    setCapturedBlobUrl(null);
    setCapturedFile(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera API is not supported on this browser or environment.');
      setIsInitializing(false);
      return;
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('Camera access was denied. Please allow camera permissions in your browser or choose gallery upload.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('No camera device was detected on your system. Please use file upload instead.');
      } else {
        setCameraError(`Camera initialization failed: ${err.message || 'Unknown device error'}`);
      }
    } finally {
      setIsInitializing(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopTracks();
      setCapturedBlobUrl(null);
      setCapturedFile(null);
      setCameraError(null);
    }
    return () => {
      stopTracks();
    };
  }, [isOpen]);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `craft-photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
        const url = URL.createObjectURL(blob);
        setCapturedFile(file);
        setCapturedBlobUrl(url);
        stopTracks();
      },
      'image/jpeg',
      0.92
    );
  };

  const handleRetake = () => {
    if (capturedBlobUrl) {
      URL.revokeObjectURL(capturedBlobUrl);
      setCapturedBlobUrl(null);
      setCapturedFile(null);
    }
    startCamera();
  };

  const handleConfirm = () => {
    if (capturedFile) {
      onPhotoCaptured(capturedFile);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-craft border border-craft-border max-w-lg w-full overflow-hidden shadow-craft-lg flex flex-col">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-craft-border flex items-center justify-between bg-craft-subtle">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-craft-primary" />
            <h3 className="font-serif font-bold text-sm text-craft-text">
              {t.studio.takePhoto || 'Capture Product Photo'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-craft-text-muted hover:text-craft-text focus-ring"
            aria-label="Close camera"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Viewfinder / Preview Area */}
        <div className="relative aspect-4/3 bg-black flex items-center justify-center overflow-hidden">
          {cameraError ? (
            <div className="p-6 text-center space-y-3 max-w-sm">
              <div className="w-10 h-10 rounded-full bg-red-950/60 text-red-400 border border-red-500/30 flex items-center justify-center mx-auto">
                <AlertCircle className="w-5 h-5" />
              </div>
              <p className="text-xs text-red-200 leading-relaxed font-medium">
                {cameraError}
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={startCamera}
                  className="bg-zinc-800 text-zinc-100 border-zinc-700 hover:bg-zinc-700 text-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5 mr-1" />
                  Retry Camera
                </Button>
                {onFallbackToUpload && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      onClose();
                      onFallbackToUpload();
                    }}
                    className="text-xs"
                  >
                    <UploadCloud className="w-3.5 h-3.5 mr-1" />
                    Upload File Instead
                  </Button>
                )}
              </div>
            </div>
          ) : capturedBlobUrl ? (
            <img
              src={capturedBlobUrl}
              alt="Captured craft snapshot"
              className="w-full h-full object-contain"
            />
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${isInitializing ? 'opacity-0' : 'opacity-100'}`}
              />
              {isInitializing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white space-y-2">
                  <RefreshCw className="w-6 h-6 animate-spin text-craft-gold" />
                  <span className="text-xs font-medium">Starting camera...</span>
                </div>
              )}
            </>
          )}

          {/* Hidden Canvas for Frame Capture */}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Controls Footer */}
        <div className="p-4 border-t border-craft-border bg-white flex items-center justify-between gap-3">
          {capturedBlobUrl ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleRetake}
                className="flex items-center gap-1.5 text-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t.studio.retakeButton || 'Retake Photo'}</span>
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleConfirm}
                className="flex items-center gap-1.5 text-xs shadow-craft-sm"
              >
                <Check className="w-4 h-4" />
                <span>Use This Photo</span>
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                disabled={Boolean(cameraError) || isInitializing || !stream}
                onClick={handleCapture}
                className="flex items-center gap-2 text-xs shadow-craft-sm px-5"
              >
                <Camera className="w-4 h-4 text-craft-gold" />
                <span>Take Snapshot</span>
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
