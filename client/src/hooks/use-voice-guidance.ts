import { useState, useEffect, useCallback, useRef } from 'react';

export interface VoiceGuidanceConfig {
  enabled: boolean;
  speed: number;
  volume: number;
  voice: string;
  autoAnnounce: boolean;
}

export interface VoiceCommand {
  command: string;
  description: string;
  action: () => void;
  keywords: string[];
}

export function useVoiceGuidance() {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [config, setConfig] = useState<VoiceGuidanceConfig>({
    enabled: true,
    speed: 1,
    volume: 0.8,
    voice: '',
    autoAnnounce: true
  });
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const synthesisRef = useRef<SpeechSynthesis | null>(null);
  const commandsRef = useRef<VoiceCommand[]>([]);

  // Initialize speech APIs
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const speechSynthesis = window.speechSynthesis;
      
      if (SpeechRecognition && speechSynthesis) {
        setIsSupported(true);
        synthesisRef.current = speechSynthesis;
        
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        
        recognition.onresult = (event) => {
          const last = event.results.length - 1;
          const command = event.results[last][0].transcript.toLowerCase().trim();
          handleVoiceCommand(command);
        };
        
        recognition.onerror = (event) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
        };
        
        recognition.onend = () => {
          setIsListening(false);
        };
        
        recognitionRef.current = recognition;
      }
    }
    
    // Load saved configuration
    const savedConfig = localStorage.getItem('voiceGuidanceConfig');
    if (savedConfig) {
      setConfig(JSON.parse(savedConfig));
    }
  }, []);

  // Save configuration changes
  useEffect(() => {
    localStorage.setItem('voiceGuidanceConfig', JSON.stringify(config));
  }, [config]);

  const speak = useCallback((text: string, priority: 'low' | 'normal' | 'high' = 'normal') => {
    if (!config.enabled || !synthesisRef.current) return;

    // Cancel previous speech for high priority messages
    if (priority === 'high') {
      synthesisRef.current.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = config.speed;
    utterance.volume = config.volume;
    
    if (config.voice) {
      const voices = synthesisRef.current.getVoices();
      const selectedVoice = voices.find(voice => voice.name === config.voice);
      if (selectedVoice) utterance.voice = selectedVoice;
    }

    synthesisRef.current.speak(utterance);
  }, [config]);

  const startListening = useCallback(() => {
    if (!isSupported || !recognitionRef.current || isListening) return;
    
    try {
      recognitionRef.current.start();
      setIsListening(true);
      speak("Voice commands activated. Say help for available commands.", 'high');
    } catch (error) {
      console.error('Failed to start voice recognition:', error);
    }
  }, [isSupported, isListening, speak]);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current || !isListening) return;
    
    recognitionRef.current.stop();
    setIsListening(false);
    speak("Voice commands deactivated.", 'high');
  }, [isListening, speak]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const registerCommand = useCallback((command: VoiceCommand) => {
    commandsRef.current.push(command);
  }, []);

  const unregisterCommand = useCallback((commandName: string) => {
    commandsRef.current = commandsRef.current.filter(cmd => cmd.command !== commandName);
  }, []);

  const handleVoiceCommand = useCallback((spokenText: string) => {
    const normalizedText = spokenText.toLowerCase().trim();
    
    // Find matching command
    const matchedCommand = commandsRef.current.find(cmd => {
      return cmd.keywords.some(keyword => 
        normalizedText.includes(keyword.toLowerCase()) ||
        normalizedText === cmd.command.toLowerCase()
      );
    });

    if (matchedCommand) {
      speak(`Executing ${matchedCommand.description}`, 'normal');
      try {
        matchedCommand.action();
      } catch (error) {
        speak("Sorry, that command failed to execute.", 'high');
        console.error('Voice command execution error:', error);
      }
    } else if (normalizedText.includes('help')) {
      speakAvailableCommands();
    } else {
      speak("Command not recognized. Say help for available commands.", 'normal');
    }
  }, [speak]);

  const speakAvailableCommands = useCallback(() => {
    const commands = commandsRef.current.map(cmd => cmd.description).join(', ');
    speak(`Available commands: ${commands}. You can also say stop listening to deactivate voice commands.`, 'high');
  }, [speak]);

  const announcePageContent = useCallback((content: string) => {
    if (config.autoAnnounce) {
      speak(content, 'normal');
    }
  }, [config.autoAnnounce, speak]);

  const announceProduct = useCallback((productName: string, price: string, rating?: number) => {
    let announcement = `Product: ${productName}, Price: ${price}`;
    if (rating) {
      announcement += `, Rating: ${rating} out of 5 stars`;
    }
    speak(announcement, 'normal');
  }, [speak]);

  const announceNavigation = useCallback((destination: string) => {
    speak(`Navigating to ${destination}`, 'normal');
  }, [speak]);

  const getAvailableVoices = useCallback(() => {
    if (!synthesisRef.current) return [];
    return synthesisRef.current.getVoices();
  }, []);

  return {
    isSupported,
    isListening,
    config,
    setConfig,
    speak,
    startListening,
    stopListening,
    toggleListening,
    registerCommand,
    unregisterCommand,
    announcePageContent,
    announceProduct,
    announceNavigation,
    getAvailableVoices
  };
}

// Global speech recognition interface
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}