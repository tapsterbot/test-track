import { useState, useEffect, useRef, useCallback } from 'react';
import { MempoolData, WebSocketMessage, WebSocketConnectionState, FeeStats } from '@/types/mempool';

const MEMPOOL_WS_URL = 'wss://mempool.space/api/v1/ws';

export const useMempoolWebSocket = (isMessagesPaused: boolean = false) => {
  const [data, setData] = useState<MempoolData>({
    blocks: [],
    mempoolBlocks: [],
    stats: null,
    fees: null,
    pendingTxCount: 0,
    live2hChart: [],
    messages: [],
    connectionState: {
      connected: false,
      connecting: false,
      error: null,
      lastMessage: 0,
      messageCount: 0,
      connectedAt: null,
      disconnectedAt: null,
      totalDataTransferred: 0,
      hasEverConnected: false,
    },
  });

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const isMessagesPausedRef = useRef(isMessagesPaused);
  const isManualDisconnect = useRef(false);

  // Update the ref whenever isMessagesPaused changes
  useEffect(() => {
    isMessagesPausedRef.current = isMessagesPaused;
  }, [isMessagesPaused]);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    // Reset manual disconnect flag when connecting
    isManualDisconnect.current = false;

    setData(prev => ({
      ...prev,
      connectionState: {
        ...prev.connectionState,
        connecting: true,
        error: null,
      },
    }));

    try {
      const ws = new WebSocket(MEMPOOL_WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        reconnectAttempts.current = 0;
        
        // Send initialization message first
        ws.send(JSON.stringify({
          action: 'init'
        }));
        
        // Subscribe to data streams
        ws.send(JSON.stringify({
          action: 'want',
          data: ['blocks', 'stats', 'mempool-blocks', 'live-2h-chart']
        }));
        
        // Track mempool block
        ws.send(JSON.stringify({
          'track-mempool-block': 0
        }));

        setData(prev => ({
          ...prev,
          connectionState: {
            connected: true,
            connecting: false,
            error: null,
            lastMessage: Date.now(),
            messageCount: prev.connectionState.messageCount,
            connectedAt: Date.now(),
            disconnectedAt: null,
            totalDataTransferred: prev.connectionState.totalDataTransferred,
            hasEverConnected: true,
          },
        }));
      };

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          
          // Track data transferred
          const dataSize = new Blob([event.data]).size;
          
          setData(prev => {
            const newData = { ...prev };
            
            // Store the raw message for the Messages tab (only if not paused)
            if (!isMessagesPausedRef.current) {
              const messageData = {
                id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                timestamp: Date.now(),
                message: message,
                type: Object.keys(message).find(key => message[key as keyof WebSocketMessage] !== undefined) || 'unknown'
              };
              
              // Add to messages array and keep only last 50 messages
              newData.messages = [messageData, ...prev.messages].slice(0, 50);
            }
            
            // Handle new single block format
            if (message.block) {
              
              // Validate block has required fields
              if (message.block.id && message.block.height) {
                // Add single block to the array and deduplicate
                const allBlocks = [message.block, ...prev.blocks];
                
                // Deduplicate by keeping the first occurrence of each unique block height
                const seen = new Set();
                const uniqueBlocks = allBlocks.filter(block => {
                  if (!block.height) return false; // Skip blocks without height
                  
                  if (seen.has(block.height)) {
                    return false; // Skip duplicate
                  }
                  seen.add(block.height);
                  return true;
                });
                
                // Sort by height in descending order (most recent first)
                const sortedBlocks = uniqueBlocks.sort((a, b) => b.height - a.height);
                
                newData.blocks = sortedBlocks.slice(0, 10); // Keep last 10 unique blocks
              } else {
                console.warn('Received invalid block (missing id or height):', message.block);
              }
            }
            
            // Handle new mempool-blocks format
            if (message['mempool-blocks']) {
              
              // Store mempool blocks separately - these are different from actual blocks
              const validMempoolBlocks = message['mempool-blocks'].filter(block => 
                block.id && block.height
              );
              
              if (validMempoolBlocks.length > 0) {
                // Keep mempool blocks separate and limit to last 10
                newData.mempoolBlocks = validMempoolBlocks.slice(0, 10);
              } else {
                console.warn('No valid blocks in mempool-blocks message');
              }
            }
            
            // Handle stats
            if (message.stats) {
              newData.stats = message.stats;
              // Extract pending transaction count from stats
              newData.pendingTxCount = message.stats.unconfirmed_tx_count || 0;
            }
            
            // Handle mempoolInfo (legacy support)
            if (message.mempoolInfo) {
              newData.stats = message.mempoolInfo;
              // Extract pending transaction count from mempool info size field
              newData.pendingTxCount = (message.mempoolInfo as any).size || 0;
            }
            
            // Handle fees
            if (message.fees) {
              newData.fees = message.fees;
            }
            
            // Handle live-2h-chart
            if (message['live-2h-chart']) {
              newData.live2hChart = message['live-2h-chart'];
            }
            
            // Legacy support for old format
            if (message.blocks) {
              
              // Deduplicate blocks by hash or height, then keep last 10
              const allBlocks = [...message.blocks, ...prev.blocks];
              const uniqueBlocks = allBlocks.filter((block, index, self) => {
                const blockId = (block as any).id || (block as any).blockHash || (block as any).hash;
                const blockHeight = (block as any).height || (block as any).blockHeight;
                
                // Find first occurrence of this block (by hash or height)
                const firstIndex = self.findIndex(b => {
                  const bId = (b as any).id || (b as any).blockHash || (b as any).hash;
                  const bHeight = (b as any).height || (b as any).blockHeight;
                  return (blockId && bId && blockId === bId) || 
                         (blockHeight && bHeight && blockHeight === bHeight);
                });
                
                return index === firstIndex;
              });
              
              // Sort by height in descending order (most recent first)
              const sortedBlocks = uniqueBlocks.sort((a, b) => {
                const heightA = (a as any).height || (a as any).blockHeight || 0;
                const heightB = (b as any).height || (b as any).blockHeight || 0;
                return heightB - heightA;
              });
              
              newData.blocks = sortedBlocks.slice(0, 10); // Keep last 10 unique blocks
            }
            
            if (message.live2hChart) {
              newData.live2hChart = message.live2hChart;
            }

            return {
              ...newData,
              connectionState: {
                ...newData.connectionState,
                lastMessage: Date.now(),
                messageCount: newData.connectionState.messageCount + 1,
                totalDataTransferred: newData.connectionState.totalDataTransferred + dataSize,
              },
            };
          });
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      ws.onclose = (event) => {
        setData(prev => ({
          ...prev,
          connectionState: {
            ...prev.connectionState,
            connected: false,
            connecting: false,
            error: `Connection closed: ${event.code} ${event.reason}`,
            disconnectedAt: Date.now(),
            // Keep hasEverConnected as true if it was ever connected
          },
        }));

        // Attempt to reconnect only if it wasn't a manual disconnect
        if (!isManualDisconnect.current && reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current++;
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, delay);
        } else if (isManualDisconnect.current) {
        } else {
          setData(prev => ({
            ...prev,
            connectionState: {
              ...prev.connectionState,
              error: 'Max reconnection attempts reached',
            },
          }));
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setData(prev => ({
          ...prev,
          connectionState: {
            ...prev.connectionState,
            error: 'WebSocket connection error',
            connecting: false,
          },
        }));
      };
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      setData(prev => ({
        ...prev,
        connectionState: {
          ...prev.connectionState,
          error: 'Failed to create WebSocket connection',
          connecting: false,
        },
      }));
    }
  }, []);

  const disconnect = useCallback(() => {
    // Set manual disconnect flag
    isManualDisconnect.current = true;
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    
    setData(prev => ({
      ...prev,
      connectionState: {
        ...prev.connectionState,
        connected: false,
        connecting: false,
        connectedAt: null,
        disconnectedAt: Date.now(),
        // Keep hasEverConnected as true if it was ever connected
      },
    }));
  }, []);

  // Auto-connect removed - connection is now manual via connect() function

  return {
    data,
    connect,
    disconnect,
    isConnected: data.connectionState.connected,
    isConnecting: data.connectionState.connecting,
    error: data.connectionState.error,
  };
};