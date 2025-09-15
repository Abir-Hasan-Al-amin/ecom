import React, { useState } from 'react';
import { useVoiceGuidance } from '@/hooks/use-voice-guidance';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Mic, MicOff, Volume2, Settings, Accessibility, HelpCircle } from 'lucide-react';

export default function VoiceGuidanceControl() {
  const {
    isSupported,
    isListening,
    config,
    setConfig,
    toggleListening,
    getAvailableVoices
  } = useVoiceGuidance();

  const [showSettings, setShowSettings] = useState(false);
  const voices = getAvailableVoices();

  if (!isSupported) {
    return (
      <Card className="border-orange-200 bg-orange-50">
        <CardContent className="p-4">
          <div className="flex items-center space-x-2 text-orange-700">
            <Accessibility className="h-4 w-4" />
            <span className="text-sm">Voice guidance not supported in this browser</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2">
      {/* Main Voice Control Button */}
      <Button
        onClick={toggleListening}
        size="lg"
        className={`rounded-full shadow-lg transition-all duration-200 ${
          isListening 
            ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' 
            : 'bg-blue-500 hover:bg-blue-600 text-white'
        }`}
        aria-label={isListening ? 'Stop voice commands' : 'Start voice commands'}
      >
        {isListening ? (
          <MicOff className="h-5 w-5" />
        ) : (
          <Mic className="h-5 w-5" />
        )}
      </Button>

      {/* Status Badge */}
      {isListening && (
        <Badge 
          variant="destructive" 
          className="absolute -top-2 -left-2 animate-bounce"
        >
          Listening
        </Badge>
      )}

      {/* Settings Dialog */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="rounded-full shadow-md bg-white"
            aria-label="Voice guidance settings"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Accessibility className="h-5 w-5" />
              <span>Voice Guidance Settings</span>
            </DialogTitle>
            <DialogDescription>
              Configure voice commands and speech settings for better accessibility.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Enable/Disable Voice Guidance */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <label className="text-sm font-medium">Voice Guidance</label>
                <p className="text-xs text-gray-500">Enable voice commands and announcements</p>
              </div>
              <Switch
                checked={config.enabled}
                onCheckedChange={(enabled) => 
                  setConfig(prev => ({ ...prev, enabled }))
                }
              />
            </div>

            {/* Auto Announce */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <label className="text-sm font-medium">Auto Announce</label>
                <p className="text-xs text-gray-500">Automatically announce page content</p>
              </div>
              <Switch
                checked={config.autoAnnounce}
                onCheckedChange={(autoAnnounce) => 
                  setConfig(prev => ({ ...prev, autoAnnounce }))
                }
                disabled={!config.enabled}
              />
            </div>

            {/* Speech Speed */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Speech Speed</label>
              <Slider
                value={[config.speed]}
                onValueChange={(value) => 
                  setConfig(prev => ({ ...prev, speed: value[0] }))
                }
                min={0.5}
                max={2}
                step={0.1}
                disabled={!config.enabled}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>Slow</span>
                <span>{config.speed.toFixed(1)}x</span>
                <span>Fast</span>
              </div>
            </div>

            {/* Volume */}
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center space-x-1">
                <Volume2 className="h-4 w-4" />
                <span>Volume</span>
              </label>
              <Slider
                value={[config.volume]}
                onValueChange={(value) => 
                  setConfig(prev => ({ ...prev, volume: value[0] }))
                }
                min={0}
                max={1}
                step={0.1}
                disabled={!config.enabled}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>Quiet</span>
                <span>{Math.round(config.volume * 100)}%</span>
                <span>Loud</span>
              </div>
            </div>

            {/* Voice Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Voice</label>
              <Select
                value={config.voice}
                onValueChange={(voice) => 
                  setConfig(prev => ({ ...prev, voice }))
                }
                disabled={!config.enabled}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Default voice" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Default</SelectItem>
                  {voices.map((voice) => (
                    <SelectItem key={voice.name} value={voice.name}>
                      {voice.name} ({voice.lang})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Help Dialog */}
      <Dialog>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="rounded-full shadow-md bg-white"
            aria-label="Voice commands help"
          >
            <HelpCircle className="h-4 w-4" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Voice Commands Help</DialogTitle>
            <DialogDescription>
              Available voice commands for navigating FOXYBD
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-medium mb-2">Navigation Commands</h3>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• "Go home" or "Home page" - Navigate to home page</li>
                <li>• "Show products" or "Product page" - View all products</li>
                <li>• "Search for [product]" - Search for specific products</li>
                <li>• "Go to cart" or "Shopping cart" - View shopping cart</li>
                <li>• "My account" - Access account page</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium mb-2">Product Commands</h3>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• "Add to cart" - Add current product to cart</li>
                <li>• "Add to wishlist" - Add to wishlist</li>
                <li>• "Read description" - Read product description</li>
                <li>• "Show price" - Announce product price</li>
                <li>• "Next product" / "Previous product" - Navigate products</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium mb-2">General Commands</h3>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• "Help" - Show available commands</li>
                <li>• "Stop listening" - Deactivate voice commands</li>
                <li>• "Repeat" - Repeat last announcement</li>
                <li>• "Scroll down" / "Scroll up" - Page navigation</li>
              </ul>
            </div>

            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-xs text-blue-700">
                <strong>Tip:</strong> Speak clearly and wait for the system to respond. 
                You can interrupt speech by saying "stop" or starting a new command.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}