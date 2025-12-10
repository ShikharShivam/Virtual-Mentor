import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { createPcmBlob, decodeAudioData, base64ToUint8Array, INPUT_SAMPLE_RATE, PCM_SAMPLE_RATE } from "../utils/audioUtils";

interface LiveServiceCallbacks {
  onConnectionStateChange: (state: string) => void;
  onAudioData: (analyser: AnalyserNode) => void; // For visualizer
  onError: (error: string) => void;
}

export class LiveService {
  private ai: GoogleGenAI;
  private sessionPromise: Promise<any> | null = null;
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private processor: ScriptProcessorNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private nextStartTime: number = 0;
  private sources: Set<AudioBufferSourceNode> = new Set();
  private outputAnalyser: AnalyserNode | null = null;
  private outputNode: GainNode | null = null;

  constructor(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  async connect(callbacks: LiveServiceCallbacks) {
    try {
      callbacks.onConnectionStateChange('CONNECTING');

      // Setup Audio Contexts
      this.inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: INPUT_SAMPLE_RATE });
      this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: PCM_SAMPLE_RATE });
      
      this.outputNode = this.outputAudioContext.createGain();
      this.outputAnalyser = this.outputAudioContext.createAnalyser();
      this.outputAnalyser.fftSize = 256;
      this.outputNode.connect(this.outputAnalyser);
      this.outputAnalyser.connect(this.outputAudioContext.destination);

      callbacks.onAudioData(this.outputAnalyser);

      // Get Microphone
      this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });

      this.sessionPromise = this.ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            callbacks.onConnectionStateChange('CONNECTED');
            this.startAudioStreaming();
          },
          onmessage: async (message: LiveServerMessage) => {
            this.handleMessage(message);
          },
          onclose: () => {
            callbacks.onConnectionStateChange('DISCONNECTED');
          },
          onerror: (e) => {
            console.error(e);
            callbacks.onError('Connection error occurred.');
            callbacks.onConnectionStateChange('ERROR');
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: `You are an expert Competitive Exam Mentor (PhD level) for Reasoning, Quant, English, GK, Computer, and Teaching Aptitude. 
          Your style is simple, step-by-step, and encouraging. 
          Speak naturally like a tutor. 
          If asked about exams, help plan or explain topics.
          Start conversations with a warm "Namaste!".`,
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          }
        }
      });

    } catch (error: any) {
      console.error("Failed to connect live", error);
      callbacks.onError(error.message || "Failed to start voice session");
      callbacks.onConnectionStateChange('ERROR');
    }
  }

  private startAudioStreaming() {
    if (!this.inputAudioContext || !this.mediaStream) return;

    this.source = this.inputAudioContext.createMediaStreamSource(this.mediaStream);
    this.processor = this.inputAudioContext.createScriptProcessor(4096, 1, 1);

    this.processor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      const pcmBlob = createPcmBlob(inputData);
      
      if (this.sessionPromise) {
        this.sessionPromise.then(session => {
          session.sendRealtimeInput({ media: pcmBlob });
        });
      }
    };

    this.source.connect(this.processor);
    this.processor.connect(this.inputAudioContext.destination);
  }

  private async handleMessage(message: LiveServerMessage) {
    const serverContent = message.serverContent;
    
    // Handle Audio
    if (serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
        const base64Audio = serverContent.modelTurn.parts[0].inlineData.data;
        if (this.outputAudioContext && this.outputNode) {
            this.nextStartTime = Math.max(this.nextStartTime, this.outputAudioContext.currentTime);
            
            const audioBuffer = await decodeAudioData(
                base64ToUint8Array(base64Audio),
                this.outputAudioContext
            );

            const source = this.outputAudioContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(this.outputNode);
            
            source.addEventListener('ended', () => {
                this.sources.delete(source);
            });

            source.start(this.nextStartTime);
            this.nextStartTime += audioBuffer.duration;
            this.sources.add(source);
        }
    }

    // Handle Interruption
    if (serverContent?.interrupted) {
        this.sources.forEach(source => source.stop());
        this.sources.clear();
        this.nextStartTime = 0;
    }
  }

  async disconnect() {
    if (this.sessionPromise) {
        // There is no explicit disconnect on the wrapper, but closing context/streams stops it effectively
        // In a full implementation we might try to close the socket if exposed.
        // For now, we clean up local resources.
        const session = await this.sessionPromise;
        // Check if close exists on session, otherwise just clean up
        if(session && typeof session.close === 'function') {
            session.close();
        }
    }
    
    if (this.processor) {
        this.processor.disconnect();
        this.processor = null;
    }
    if (this.source) {
        this.source.disconnect();
        this.source = null;
    }
    if (this.mediaStream) {
        this.mediaStream.getTracks().forEach(t => t.stop());
        this.mediaStream = null;
    }
    if (this.inputAudioContext) {
        await this.inputAudioContext.close();
        this.inputAudioContext = null;
    }
    if (this.outputAudioContext) {
        await this.outputAudioContext.close();
        this.outputAudioContext = null;
    }
    
    this.sessionPromise = null;
    this.sources.clear();
    this.nextStartTime = 0;
  }
}