import React, { useState, useRef } from 'react';
import DiagnosisResult from './DiagnosisResult';

const VibrationRecorder = () => {
  const [recording, setRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const [diagnosis, setDiagnosis] = useState(null);
  const [error, setError] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const [debug, setDebug] = useState("");

  const startRecording = async () => {
    setDiagnosis(null);
    setAudioURL(null);
    setError(null);
    setDebug("Starting recording...");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setDebug("Microphone access granted. Initializing MediaRecorder...");
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          setDebug("Audio chunk received.");
        }
      };

      mediaRecorderRef.current.onstop = () => {
        setDebug("Recording stopped. Creating audio blob...");
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);
        setDebug("Audio URL set. Ready for playback. Uploading to backend...");
        uploadAudio(audioBlob);
      };

      mediaRecorderRef.current.start();
      setRecording(true);
      setDebug("Recording started.");
    } catch (err) {
      setError('Microphone access denied or not available.');
      setDebug("Error accessing microphone.");
      console.error('Error accessing microphone:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const uploadAudio = async (audioBlob) => {
    setUploading(true);
    setDebug("Uploading audio to backend...");
    const formData = new FormData();
    formData.append('audio', audioBlob, 'vibration.webm');

    try {
      const response = await fetch('http://localhost:5000/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      setUploading(false);
      setDebug("Upload complete. Diagnosis result received.");
      // Use backend response for diagnosis result
      setDiagnosis(data.result || {
        status: 'Unknown',
        confidence: 0,
        notes: data.message || 'No diagnosis data received.',
      });
    } catch (err) {
      setUploading(false);
      setDebug("Upload failed.");
      setError('Failed to upload audio to backend.');
      console.error('Upload error:', err);
    }
  };

 return (
  <div className="p-6 bg-white shadow-md rounded-md text-center max-w-md mx-auto">
    <h2 className="text-xl font-semibold mb-4">🎙️ Vibration Recorder</h2>

    {/* ✅ Error Message */}
    {error && (
      <p className="text-sm text-red-500 mt-2">{error}</p>
    )}

    {/* ✅ Control Button */}
    <button
      onClick={recording ? stopRecording : startRecording}
      disabled={uploading}
      className={`px-6 py-2 rounded text-white ${
        recording ? 'bg-red-600' : 'bg-blue-600'
      } ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {recording
        ? '🛑 Stop Recording'
        : uploading
        ? '⏳ Uploading...'
        : '🎤 Start Recording'}
    </button>

    {/* ✅ Uploading Message */}
    {uploading && (
      <p className="text-sm text-blue-500 mt-2">Uploading audio...</p>
    )}

    {/* ✅ Debug Message */}
    {debug && (
      <p className="text-xs text-gray-400 mt-2">{debug}</p>
    )}

    {/* ✅ Playback */}
    {audioURL && (
      <div className="mt-4">
        <p className="text-gray-700 mb-2">Playback:</p>
        <audio controls src={audioURL} className="mx-auto" />
      </div>
    )}

    {/* ✅ Diagnosis Message */}
    {diagnosis && (
      <p className="text-green-600 mt-2">Diagnosis complete ✅</p>
    )}

    {/* ✅ Diagnosis Component */}

    <DiagnosisResult result={diagnosis} />
  </div>
);

};

export default VibrationRecorder;