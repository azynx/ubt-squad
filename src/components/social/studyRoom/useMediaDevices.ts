import { useState, useEffect, useCallback } from 'react';

export interface MediaDeviceOption {
  deviceId: string;
  label: string;
}

export interface UseMediaDevicesResult {
  cameras: MediaDeviceOption[];
  microphones: MediaDeviceOption[];
  selectedCameraId: string;
  selectedMicrophoneId: string;
  setSelectedCameraId: (id: string) => void;
  setSelectedMicrophoneId: (id: string) => void;
  permissionState: 'prompt' | 'granted' | 'denied';
  error: string | null;
  refreshDevices: () => Promise<void>;
}

export function useMediaDevices(): UseMediaDevicesResult {
  const [cameras, setCameras] = useState<MediaDeviceOption[]>([]);
  const [microphones, setMicrophones] = useState<MediaDeviceOption[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [selectedMicrophoneId, setSelectedMicrophoneId] = useState<string>('');
  const [permissionState, setPermissionState] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const [error, setError] = useState<string | null>(null);

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) {
      setError('Құрылғыларды анықтау мүмкін болмады (браузер қолдамайды)');
      return;
    }

    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs: MediaDeviceOption[] = [];
      const audioInputs: MediaDeviceOption[] = [];

      devices.forEach((d) => {
        if (d.kind === 'videoinput') {
          videoInputs.push({
            deviceId: d.deviceId,
            label: d.label || `Камера ${videoInputs.length + 1}`
          });
        } else if (d.kind === 'audioinput') {
          audioInputs.push({
            deviceId: d.deviceId,
            label: d.label || `Микрофон ${audioInputs.length + 1}`
          });
        }
      });

      setCameras(videoInputs);
      setMicrophones(audioInputs);

      if (videoInputs.length > 0 && !selectedCameraId) {
        setSelectedCameraId(videoInputs[0].deviceId);
      }
      if (audioInputs.length > 0 && !selectedMicrophoneId) {
        setSelectedMicrophoneId(audioInputs[0].deviceId);
      }

      // Check if labels are empty (means permission not yet granted)
      const hasLabels = devices.some((d) => d.label.length > 0);
      if (hasLabels) {
        setPermissionState('granted');
      }
    } catch (e: any) {
      console.warn('enumerateDevices error:', e);
      setError(e.message || 'Құрылғыларды оқу қатесі');
    }
  }, [selectedCameraId, selectedMicrophoneId]);

  useEffect(() => {
    refreshDevices();

    if (navigator.mediaDevices?.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', refreshDevices);
      return () => {
        navigator.mediaDevices.removeEventListener('devicechange', refreshDevices);
      };
    }
  }, [refreshDevices]);

  return {
    cameras,
    microphones,
    selectedCameraId,
    selectedMicrophoneId,
    setSelectedCameraId,
    setSelectedMicrophoneId,
    permissionState,
    error,
    refreshDevices
  };
}
