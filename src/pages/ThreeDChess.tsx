import { useState, useEffect } from "react";
import { ModuleHeader } from "@/components/ModuleHeader";
import { SystemPanel } from "@/components/mission-control/SystemPanel";
import { PushButton } from "@/components/mission-control/PushButton";
import { IndicatorLight } from "@/components/mission-control/IndicatorLight";
import { RaumschachBoard } from "@/components/chess/RaumschachBoard";
import { GameSettings } from "@/components/chess/GameSettings";
import { PromotionDialog } from "@/components/chess/PromotionDialog";
import { useRaumschach } from "@/hooks/useRaumschach";
import { useChessKeyboard } from "@/hooks/useChessKeyboard";
import { useFullscreen } from "@/hooks/useFullscreen";
import { Maximize, Minimize } from "lucide-react";


export default function ThreeDChess() {
  const [isGameActive, setIsGameActive] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [clickedOnGameElement, setClickedOnGameElement] = useState(false);
  const [cameraAzimuth, setCameraAzimuth] = useState(0);
  
  const {
    gameState,
    selectedPosition,
    validMoves,
    selectSquare,
    resetGame,
    getCurrentPlayer,
    getGameStatus,
    getMoveHistory,
    gameSettings,
    updateGameSettings,
    pendingPromotion,
    handlePromotionChoice
  } = useRaumschach();

  const { isFullscreen, toggleFullscreen, isAvailable } = useFullscreen();

  const handleCameraRotateLeft = () => {
    (window as unknown as { rotateCameraLeft?: () => void }).rotateCameraLeft?.();
  };

  const handleCameraRotateRight = () => {
    (window as unknown as { rotateCameraRight?: () => void }).rotateCameraRight?.();
  };

  const {
    cursorPosition,
    isKeyboardMode,
    disableKeyboardMode
  } = useChessKeyboard(
    isGameActive,
    selectSquare,
    () => {
      resetGame();
      setIsGameActive(false);
    },
    () => {
      resetGame();
      setIsGameActive(true);
    },
    handleCameraRotateLeft,
    handleCameraRotateRight,
    cameraAzimuth
  );

  const handleNewGame = () => {
    resetGame();
    setIsGameActive(true);
  };

  const handleResetGame = () => {
    resetGame();
    setIsGameActive(false);
  };

  const handleCanvasClick = () => {
    if (!isGameActive) {
      handleNewGame();
    } else if (!isDragging && !clickedOnGameElement && !isFullscreen) {
      // Only pause if it wasn't a drag operation, wasn't clicking on game elements, and not in fullscreen
      setIsGameActive(false);
    }
    // Reset the flag after handling the click
    setClickedOnGameElement(false);
  };

  const handleCanvasPointerDown = (event: React.PointerEvent) => {
    setDragStart({ x: event.clientX || event.touches?.[0]?.clientX || 0, y: event.clientY || event.touches?.[0]?.clientY || 0 });
    setIsDragging(false);
  };

  const handleCanvasPointerMove = (event: React.PointerEvent) => {
    if (dragStart) {
      const currentX = event.clientX || event.touches?.[0]?.clientX || 0;
      const currentY = event.clientY || event.touches?.[0]?.clientY || 0;
      const distance = Math.sqrt(
        Math.pow(currentX - dragStart.x, 2) + Math.pow(currentY - dragStart.y, 2)
      );
      if (distance > 5) { // 5px threshold for drag detection
        setIsDragging(true);
      }
    }
  };

  const handleCanvasPointerUp = () => {
    setDragStart(null);
    // Reset dragging state after a short delay to ensure click event fires with correct state
    setTimeout(() => setIsDragging(false), 50);
  };

  // Prevent keyboard scrolling when game is active
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isGameActive) {
        // Prevent arrow keys, space, page up/down from scrolling the page
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'PageUp', 'PageDown'].includes(event.code)) {
          event.preventDefault();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isGameActive]);

  // Auto-activate game when entering fullscreen if paused
  useEffect(() => {
    if (isFullscreen && !isGameActive) {
      setIsGameActive(true);
    }
  }, [isFullscreen, isGameActive]);

  const handleSquareClick = (position: Position) => {
    setClickedOnGameElement(true);
    disableKeyboardMode(); // Switch to mouse mode
    selectSquare(position);
  };

  const handleMouseInteraction = () => {
    disableKeyboardMode(); // Switch to mouse mode when hovering
  };

  return (
    <>
      {/* Fullscreen Chess Board Only */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 w-screen h-screen bg-background">
          <RaumschachBoard
            gameState={gameState}
            selectedPosition={selectedPosition}
            validMoves={validMoves}
            onSquareClick={handleSquareClick}
            onCanvasClick={handleCanvasClick}
            onCanvasPointerDown={handleCanvasPointerDown}
            onCanvasPointerMove={handleCanvasPointerMove}
            onCanvasPointerUp={handleCanvasPointerUp}
            isActive={isGameActive}
            currentPlayer={getCurrentPlayer()}
            gameStatus={getGameStatus()}
            moveCount={getMoveHistory().length}
            cursorPosition={cursorPosition}
            isKeyboardMode={isKeyboardMode}
            onMouseInteraction={handleMouseInteraction}
            onCameraAzimuthChange={setCameraAzimuth}
            onCanvasReady={() => {}}
            isFullscreen={true}
            isDragging={isDragging}
          />
        </div>
      )}

      {/* Normal Layout - Hidden in fullscreen */}
      {!isFullscreen && (
        <div className="min-h-screen bg-background">
          <ModuleHeader
            moduleNumber="026"
            title="3D CHESS"
            description="5×5×5 RAUMSCHACH THREE-DIMENSIONAL CHESS"
          />
          
          <div className="container mx-auto p-4">
            {/* Compact Game Controls - Above the game */}
            <div className="mb-4">
              <div className="nasa-panel p-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-futura text-primary tracking-wide">GAME CONTROLS</h3>
                  <div className="flex gap-2">
                    <PushButton
                      label="NEW GAME"
                      onClick={handleNewGame}
                      color="green"
                      size="sm"
                    />
                    <PushButton
                      label="RESET"
                      onClick={handleResetGame}
                      color="amber"
                      size="sm"
                    />
                    {isAvailable && (
                      <PushButton
                        label="FULLSCREEN"
                        onClick={toggleFullscreen}
                        color="white"
                        size="sm"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
              {/* Main 3D Chess Board */}
              <div className="lg:col-span-3">
                <SystemPanel title="3D CHESS BOARD" fullWidth>
                  <div className="w-full h-[600px]">
                    <RaumschachBoard
                      gameState={gameState}
                      selectedPosition={selectedPosition}
                      validMoves={validMoves}
                      onSquareClick={handleSquareClick}
                      onCanvasClick={handleCanvasClick}
                      onCanvasPointerDown={handleCanvasPointerDown}
                      onCanvasPointerMove={handleCanvasPointerMove}
                      onCanvasPointerUp={handleCanvasPointerUp}
                      isActive={isGameActive}
                      currentPlayer={getCurrentPlayer()}
                      gameStatus={getGameStatus()}
                      moveCount={getMoveHistory().length}
                      cursorPosition={cursorPosition}
                      isKeyboardMode={isKeyboardMode}
                      onMouseInteraction={handleMouseInteraction}
                      onCameraAzimuthChange={setCameraAzimuth}
                      onCanvasReady={() => {}}
                      isFullscreen={false}
                      isDragging={isDragging}
                    />
                  </div>
                </SystemPanel>
              </div>

              {/* Control Panels */}
              <div className="space-y-4">
                {/* Game Settings */}
                <GameSettings
                  settings={gameSettings}
                  onUpdateSettings={updateGameSettings}
                />

                {/* Instructions */}
                <SystemPanel title="CONTROLS">
                  <div className="text-xs text-muted-foreground grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-primary mb-1">MOUSE/TOUCH:</div>
                      <div>• Click/tap pieces to select</div>
                      <div>• Click/tap valid squares to move</div>
                      <div>• Drag to orbit camera</div>
                      <div>• Scroll/pinch to zoom</div>
                    </div>
                    <div>
                      <div className="text-primary mb-1">KEYBOARD:</div>
                      <div>• Arrow keys to navigate</div>
                      <div>• Page Up/Down or Shift+Up/Down for levels</div>
                      <div>• Ctrl+Left/Right to rotate camera</div>
                      <div>• Space/Enter to select</div>
                      <div>• Escape to deselect</div>
                      <div>• R to reset, N for new game</div>
                    </div>
                  </div>
                </SystemPanel>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Promotion Dialog */}
      {pendingPromotion && (
        <PromotionDialog
          isOpen={true}
          color={pendingPromotion.color}
          onSelect={handlePromotionChoice}
        />
      )}
    </>
  );
}