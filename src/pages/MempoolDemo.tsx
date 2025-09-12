import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useMempoolWebSocket } from '@/hooks/useMempoolWebSocket';
import { WebSocketMessageData } from '@/types/mempool';
import { 
  Activity, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  Bitcoin, 
  Clock, 
  TrendingUp,
  Database,
  AlertCircle,
  CheckCircle,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

const MessageItem = ({ messageData }: { messageData: WebSocketMessageData }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString();
  };
  
  const getMessageTypeColor = (type: string) => {
    switch (type) {
      case 'block': return 'bg-blue-100 text-blue-800';
      case 'mempool-blocks': return 'bg-purple-100 text-purple-800';
      case 'stats': return 'bg-green-100 text-green-800';
      case 'fees': return 'bg-yellow-100 text-yellow-800';
      case 'live-2h-chart': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  
  const formattedJson = JSON.stringify(messageData.message, null, 2);
  
  return (
    <div className="border rounded-lg p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="h-6 w-6 p-0"
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>
          <Badge className={getMessageTypeColor(messageData.type)}>
            {messageData.type}
          </Badge>
          <span className="text-sm text-muted-foreground">
            {formatTime(messageData.timestamp)}
          </span>
        </div>
        <div className="text-xs text-muted-foreground">
          ID: {messageData.id.split('-')[1]}
        </div>
      </div>
      
      {isExpanded && (
        <div className="text-sm font-mono bg-muted/50 p-2 rounded border-l-2 border-muted-foreground/20 max-h-96 overflow-auto">
          {formattedJson}
        </div>
      )}
    </div>
  );
};

const MempoolDemo = () => {
  const [isMessagesPaused, setIsMessagesPaused] = useState(false);
  const { data, connect, disconnect, isConnected, isConnecting, error } = useMempoolWebSocket(isMessagesPaused);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [, forceUpdate] = useState({});
  const [messageFilters, setMessageFilters] = useState({
    'mempoolInfo': true,
    'blocks': true,
    'projected-mempool-transactions': true,
    'projected-block-transactions': true,
    'live-2h-chart': true,
    'stratumJobs': true,
    'other': true,
  });




  // Update timer every second when disconnected
  React.useEffect(() => {
    if (!isConnected && data.connectionState.hasEverConnected && data.connectionState.disconnectedAt) {
      const interval = setInterval(() => {
        forceUpdate({});
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isConnected, data.connectionState.hasEverConnected, data.connectionState.disconnectedAt]);

  const formatSats = (sats: number) => {
    return new Intl.NumberFormat().format(sats) + ' sats';
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString();
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    return (bytes / Math.pow(1000, 2)).toFixed(2) + ' ' + sizes[2];
  };

  const formatDuration = (timestamp: number | null) => {
    if (!timestamp) return 'Not connected';
    const now = Date.now();
    const diff = now - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ${hours % 24}h`;
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  };

  const getConnectionDuration = () => {
    if (isConnected) {
      return formatDuration(data.connectionState.connectedAt);
    } else if (data.connectionState.hasEverConnected && data.connectionState.disconnectedAt) {
      return formatDuration(data.connectionState.disconnectedAt);
    } else {
      return 'Not connected';
    }
  };

  const toggleMessageFilter = (filterType: string) => {
    setMessageFilters(prev => ({
      ...prev,
      [filterType]: !prev[filterType as keyof typeof prev]
    }));
  };

  const filteredMessages = data.messages.filter(messageData => {
    const messageType = messageData.type;
    
    // Check if it's a known filter type
    if (messageFilters[messageType as keyof typeof messageFilters] !== undefined) {
      return messageFilters[messageType as keyof typeof messageFilters];
    }
    
    // If it's not a known type, check the "other" filter
    return messageFilters.other;
  });

  const getConnectionStatus = () => {
    if (isConnecting) return { text: 'Connecting...', color: 'text-yellow-500', icon: RefreshCw };
    if (isConnected) return { text: 'Connected', color: 'text-green-500', icon: CheckCircle };
    return { text: 'Disconnected', color: 'text-red-500', icon: WifiOff };
  };

  const status = getConnectionStatus();
  const StatusIcon = status.icon;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-primary">Module 027: Mempool WebSocket</h1>
            <p className="text-muted-foreground mt-2">
              Real-time Bitcoin network data via mempool.space WebSocket API
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <StatusIcon className={`h-5 w-5 ${status.color} ${isConnecting ? 'animate-spin' : ''}`} />
              <span className={`font-medium ${status.color}`}>{status.text}</span>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={connect}
                disabled={isConnected || isConnecting}
                variant="outline"
                size="sm"
              >
                <Wifi className="h-4 w-4 mr-2" />
                Connect
              </Button>
              <Button
                onClick={disconnect}
                disabled={!isConnected}
                variant="outline"
                size="sm"
              >
                <WifiOff className="h-4 w-4 mr-2" />
                Disconnect
              </Button>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Connection Error: {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Connection Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Connection Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{data.connectionState.messageCount}</div>
                <div className="text-sm text-muted-foreground">Messages Received</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {data.connectionState.lastMessage ? 
                    Math.floor((Date.now() - data.connectionState.lastMessage) / 1000) : 0}s
                </div>
                <div className="text-sm text-muted-foreground">Last Message</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {formatBytes(data.connectionState.totalDataTransferred)}
                </div>
                <div className="text-sm text-muted-foreground">Data Transferred</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${!isConnected && !data.connectionState.hasEverConnected ? 'text-red-500' : 'text-primary'}`}>
                  {getConnectionDuration()}
                </div>
                <div className="text-sm text-muted-foreground">
                  {isConnected ? 'Connected for' : (data.connectionState.hasEverConnected ? 'Disconnected for' : 'Never connected')}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="blocks">Blocks</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Fee Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Fee Stats
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {data.fees ? (
                    <>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Fastest</span>
                        <span className="font-medium">{data.fees.fastestFee} sat/vB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">30 min</span>
                        <span className="font-medium">{data.fees.halfHourFee} sat/vB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">1 hour</span>
                        <span className="font-medium">{data.fees.hourFee} sat/vB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Economy</span>
                        <span className="font-medium">{data.fees.economyFee} sat/vB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Minimum</span>
                        <span className="font-medium">{data.fees.minimumFee} sat/vB</span>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      <div className="text-sm">
                        {!isConnected ? 'Connect to load fee data' : 'Loading fee data...'}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Latest Block */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bitcoin className="h-5 w-5" />
                    Latest Block
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {(() => {
                    // Get the most recently received block (first in array since new blocks are added to the beginning)
                    const latestBlock = data.blocks.length > 0 ? data.blocks[0] : null;
                    
                    // Check if we have a valid block
                    if (!latestBlock || !latestBlock.height) {
                      return (
                        <div className="text-center py-4 text-muted-foreground">
                          <div className="text-sm">
                            {!isConnected ? 'Connect to load block data' : 'Loading block data...'}
                          </div>
                        </div>
                      );
                    }
                    
                    
                    return (
                      <>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Height</span>
                          <span className="font-medium">{latestBlock.height}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Time</span>
                          <span className="font-medium">{latestBlock.timestamp ? formatTime(latestBlock.timestamp) : 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Size</span>
                          <span className="font-medium">{formatBytes(latestBlock.size || 0)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Tx Count</span>
                          <span className="font-medium">{latestBlock.tx_count || 0}</span>
                        </div>
                      </>
                    );
                  })()}
                </CardContent>
              </Card>

              {/* Network Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Network Activity
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-center">
                    <div className="text-lg font-medium">
                      {data.pendingTxCount > 0 ? data.pendingTxCount.toLocaleString() : '---'}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {data.pendingTxCount > 0 ? 'pending' : (!isConnected ? 'Connect to load data' : 'Loading...')}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Blocks Tab */}
          <TabsContent value="blocks" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Blocks</CardTitle>
                <CardDescription>
                  Latest blocks from the Bitcoin network
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {!isConnected && data.blocks.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Click "Connect" to start receiving real-time Bitcoin data.
                    </div>
                  ) : data.blocks.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No blocks received yet. Make sure the WebSocket is connected.
                    </div>
                  ) : data.blocks.filter(block => block && block.height && block.height > 0).length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No valid blocks received yet. Waiting for valid block data...
                    </div>
                  ) : (
                    data.blocks
                      .filter(block => block && block.height && block.height > 0) // Filter out invalid blocks
                      .sort((a, b) => {
                        const heightA = a.height;
                        const heightB = b.height;
                        return heightB - heightA; // Sort by height descending (latest first)
                      })
                      .map((block, index) => {
                      const blockHeight = block.height;
                      const blockTime = block.timestamp;
                      const blockSize = block.size || 0;
                      const blockWeight = block.weight || 0;
                      const txCount = block.tx_count || 0;
                      const feeRate = block.extras?.avgFeeRate || 0;
                      
                      return (
                        <div key={block.id || `block-${index}`} className="border rounded-lg p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Badge 
                                variant="outline" 
                                className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                                onClick={() => window.open(`https://mempool.space/block/${blockHeight}`, '_blank')}
                              >
                                #{blockHeight}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="h-4 w-4" />
                              {blockTime ? formatTime(blockTime) : 'N/A'}
                            </div>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">Size: </span>
                              <span className="font-medium">{formatBytes(blockSize)}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Weight: </span>
                              <span className="font-medium">{blockWeight.toLocaleString()} vB</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Tx Count: </span>
                              <span className="font-medium">{txCount}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Fee Rate: </span>
                              <span className="font-medium">{feeRate} sat/vB</span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>


          {/* Messages Tab */}
          <TabsContent value="messages" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>WebSocket Messages</CardTitle>
                    <CardDescription>
                      Real-time messages received from the mempool.space WebSocket API
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {data.messages.length} messages
                    </Badge>
                    <Button
                      variant={isMessagesPaused ? "default" : "outline"}
                      size="sm"
                      onClick={() => setIsMessagesPaused(!isMessagesPaused)}
                      disabled={!isConnected}
                    >
                      {isMessagesPaused ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Resume
                        </>
                      ) : (
                        <>
                          <Clock className="h-4 w-4 mr-2" />
                          Pause
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {!isConnected && data.messages.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Click "Connect" to start receiving real-time Bitcoin data.
                  </div>
                ) : data.messages.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No messages received yet. Make sure the WebSocket is connected.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Message Filters */}
                    <div className="space-y-3">
                      <div className="text-sm font-medium text-muted-foreground">Filter by message type:</div>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(messageFilters).map(([filterType, isEnabled]) => (
                          <Button
                            key={filterType}
                            variant={isEnabled ? "default" : "outline"}
                            size="sm"
                            onClick={() => toggleMessageFilter(filterType)}
                            className="h-8"
                          >
                            {filterType}
                          </Button>
                        ))}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Showing {filteredMessages.length} of {data.messages.length} messages
                      </div>
                    </div>

                    {/* Messages */}
                    <div className="space-y-3">
                      {isMessagesPaused ? (
                        <div className="text-center py-4 text-muted-foreground border rounded-lg bg-muted/20">
                          <Clock className="h-8 w-8 mx-auto mb-2" />
                          <div className="font-medium">Messages Paused</div>
                          <div className="text-sm">Click "Resume" to continue receiving messages</div>
                        </div>
                      ) : null}
                      {filteredMessages.slice(0, 10).map((messageData) => (
                        <MessageItem key={messageData.id} messageData={messageData} />
                      ))}
                      {filteredMessages.length === 0 && data.messages.length > 0 ? (
                        <div className="text-center py-4 text-muted-foreground">
                          <div className="text-sm">No messages match the current filters</div>
                          <div className="text-xs mt-1">Try enabling some message types above</div>
                        </div>
                      ) : null}
                      {filteredMessages.length > 10 && (
                        <div className="text-center py-2 text-sm text-muted-foreground">
                          Showing latest 10 of {filteredMessages.length} filtered messages
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-sm text-muted-foreground">
              <p>Module 027: WebSocket & Real-time Demo</p>
              <p>Testing WebSocket connections, real-time updates, and live data streams</p>
              <div className="flex justify-center gap-4 mt-2">
                <Badge variant="outline">WebSocket</Badge>
                <Badge variant="outline">Real-time data</Badge>
                <Badge variant="outline">Mempool tracking</Badge>
                <Badge variant="outline">Live updates</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MempoolDemo;
