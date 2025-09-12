import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';

// Extend types for fullscreen API
interface ExtendedDocument extends Document {
  webkitFullscreenEnabled?: boolean;
  mozFullScreenEnabled?: boolean;
  msFullscreenEnabled?: boolean;
  webkitExitFullscreen?: () => Promise<void>;
  mozCancelFullScreen?: () => Promise<void>;
  msExitFullscreen?: () => Promise<void>;
  webkitFullscreenElement?: Element | null;
  mozFullScreenElement?: Element | null;
  msFullscreenElement?: Element | null;
}

interface ExtendedElement extends Element {
  webkitRequestFullscreen?: () => Promise<void>;
  mozRequestFullScreen?: () => Promise<void>;
  msRequestFullscreen?: () => Promise<void>;
}

export function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { toast } = useToast();

  // Check if fullscreen is available
  const isAvailable = useCallback(() => {
    return !!(
      document.fullscreenEnabled ||
      (document as ExtendedDocument).webkitFullscreenEnabled ||
      (document as ExtendedDocument).mozFullScreenEnabled ||
      (document as ExtendedDocument).msFullscreenEnabled
    );
  }, []);

  // Enter fullscreen mode
  const enterFullscreen = useCallback(async () => {
    if (!isAvailable()) {
      toast({
        title: "Fullscreen not available",
        description: "Your browser doesn't support fullscreen mode",
        variant: "destructive",
      });
      return false;
    }

    try {
      const element = document.documentElement as ExtendedElement;
      
      if (element.requestFullscreen) {
        await element.requestFullscreen();
      } else if (element.webkitRequestFullscreen) {
        await element.webkitRequestFullscreen();
      } else if (element.mozRequestFullScreen) {
        await element.mozRequestFullScreen();
      } else if (element.msRequestFullscreen) {
        await element.msRequestFullscreen();
      }

      return true;
    } catch (error) {
      console.error('Error entering fullscreen:', error);
      toast({
        title: "Fullscreen error",
        description: "Failed to enter fullscreen mode",
        variant: "destructive",
      });
      return false;
    }
  }, [isAvailable, toast]);

  // Exit fullscreen mode
  const exitFullscreen = useCallback(async () => {
    try {
      const extendedDoc = document as ExtendedDocument;
      if (extendedDoc.exitFullscreen) {
        await extendedDoc.exitFullscreen();
      } else if (extendedDoc.webkitExitFullscreen) {
        await extendedDoc.webkitExitFullscreen();
      } else if (extendedDoc.mozCancelFullScreen) {
        await extendedDoc.mozCancelFullScreen();
      } else if (extendedDoc.msExitFullscreen) {
        await extendedDoc.msExitFullscreen();
      }

      return true;
    } catch (error) {
      console.error('Error exiting fullscreen:', error);
      toast({
        title: "Fullscreen error",
        description: "Failed to exit fullscreen mode",
        variant: "destructive",
      });
      return false;
    }
  }, [toast]);

  // Toggle fullscreen mode
  const toggleFullscreen = useCallback(async () => {
    if (isFullscreen) {
      return await exitFullscreen();
    } else {
      return await enterFullscreen();
    }
  }, [isFullscreen, enterFullscreen, exitFullscreen]);

  // Check current fullscreen state
  const checkFullscreenState = useCallback(() => {
    const extendedDoc = document as ExtendedDocument;
    const fullscreenElement = 
      extendedDoc.fullscreenElement ||
      extendedDoc.webkitFullscreenElement ||
      extendedDoc.mozFullScreenElement ||
      extendedDoc.msFullscreenElement;
    
    // Simply check if any element is in fullscreen mode
    setIsFullscreen(!!fullscreenElement);
  }, []);

  // Listen for fullscreen changes
  useEffect(() => {
    const events = [
      'fullscreenchange',
      'webkitfullscreenchange',
      'mozfullscreenchange',
      'MSFullscreenChange'
    ];

    events.forEach(event => {
      document.addEventListener(event, checkFullscreenState);
    });

    // Initial check
    checkFullscreenState();

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, checkFullscreenState);
      });
    };
  }, [checkFullscreenState]);

  // Removed F key shortcut to prevent conflicts

  return {
    isFullscreen,
    toggleFullscreen,
    enterFullscreen,
    exitFullscreen,
    isAvailable: isAvailable()
  };
}