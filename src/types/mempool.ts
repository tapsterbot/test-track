// TypeScript types for mempool.space WebSocket API data

export interface MempoolBlock {
  id: string;
  height: number;
  version: number;
  timestamp: number;
  bits: number;
  nonce: number;
  difficulty: number;
  merkle_root: string;
  tx_count: number;
  size: number;
  weight: number;
  previousblockhash: string;
  mediantime: number;
  stale: boolean;
  extras?: {
    totalFees: number;
    medianFee: number;
    feeRange: number[];
    reward: number;
    avgFee: number;
    avgFeeRate: number;
    utxoSetChange: number;
    totalInputs: number;
    totalOutputs: number;
    totalOutputAmt: number;
    medianFeeRate: number;
    feePercentiles: number[];
    segwit_total_tx_weight: number;
    segwit_total_size: number;
    segwit_tx_count: number;
    cpfp_count: number;
    cpfp_size: number;
    cpfp_fees: number;
    cpfp_adjustedWeight: number;
    vsize_ave: number;
    coinbase_raw: string;
    coinbase_address: string;
    coinbase_signature: string;
    coinbase_signature_ascii: string;
    header: string;
  };
}

export interface MempoolStats {
  id: number;
  added: number;
  unconfirmed_tx_count: number;
  tx_per_sec: number;
  vbytes_per_sec: number;
  total_fee: number;
  mempool_byte: number;
  // Fee percentiles by vsize
  vsize_1: number;
  vsize_2: number;
  vsize_3: number;
  vsize_4: number;
  vsize_5: number;
  vsize_6: number;
  vsize_8: number;
  vsize_10: number;
  vsize_12: number;
  vsize_15: number;
  vsize_17: number;
  vsize_20: number;
  vsize_25: number;
  vsize_30: number;
  vsize_40: number;
  vsize_50: number;
  vsize_60: number;
  vsize_70: number;
  vsize_80: number;
  vsize_90: number;
  vsize_100: number;
  vsize_125: number;
  vsize_150: number;
  vsize_175: number;
  vsize_200: number;
  vsize_250: number;
  vsize_300: number;
  vsize_350: number;
  vsize_400: number;
  vsize_500: number;
  vsize_600: number;
  vsize_700: number;
  vsize_800: number;
  vsize_900: number;
  vsize_1000: number;
  vsize_1200: number;
  vsize_1400: number;
  vsize_1600: number;
  vsize_1800: number;
  vsize_2000: number;
  vsize_2500: number;
  vsize_3000: number;
  vsize_3500: number;
  vsize_4000: number;
  vsize_5000: number;
  vsize_6000: number;
  vsize_7000: number;
  vsize_8000: number;
  vsize_9000: number;
  vsize_10000: number;
  vsize_12000: number;
  vsize_14000: number;
  vsize_16000: number;
  vsize_18000: number;
  vsize_20000: number;
  vsize_25000: number;
  vsize_30000: number;
  vsize_35000: number;
  vsize_40000: number;
  vsize_50000: number;
  vsize_60000: number;
  vsize_70000: number;
  vsize_80000: number;
  vsize_90000: number;
  vsize_100000: number;
  vsize_120000: number;
  vsize_140000: number;
  vsize_160000: number;
  vsize_180000: number;
  vsize_200000: number;
  vsize_250000: number;
  vsize_300000: number;
  vsize_350000: number;
  vsize_400000: number;
  vsize_500000: number;
  vsize_600000: number;
  vsize_700000: number;
  vsize_800000: number;
  vsize_900000: number;
  vsize_1000000: number;
}

export interface MempoolTransaction {
  txid: string;
  fee: number;
  feeRate: number;
  size: number;
  weight: number;
  vsize: number;
  value: number;
  inputs: MempoolInput[];
  outputs: MempoolOutput[];
  status: {
    confirmed: boolean;
    blockHeight?: number;
    blockHash?: string;
    blockTime?: number;
  };
}

export interface MempoolInput {
  txid: string;
  vout: number;
  prevout: {
    value: number;
    scriptpubkey: string;
    scriptpubkeyType: string;
    scriptpubkeyAddress?: string;
  };
  scriptsig: string;
  scriptsigAsm: string;
  witness?: string[];
  isCoinbase: boolean;
  sequence: number;
}

export interface MempoolOutput {
  value: number;
  scriptpubkey: string;
  scriptpubkeyType: string;
  scriptpubkeyAddress?: string;
}

export interface Live2HourChart {
  timestamp: number;
  feeRate: number;
  vbytesPerSecond: number;
}

export interface FeeStats {
  fastestFee: number;
  halfHourFee: number;
  hourFee: number;
  economyFee: number;
  minimumFee: number;
}

export interface WebSocketMessage {
  // Direct data fields from the new API format
  block?: MempoolBlock;
  'mempool-blocks'?: MempoolBlock[];
  mempoolInfo?: MempoolStats;
  stats?: MempoolStats;
  fees?: FeeStats;
  'live-2h-chart'?: Live2HourChart[];
  
  // Legacy fields for backward compatibility
  blocks?: MempoolBlock[];
  transactions?: MempoolTransaction[];
  mempoolBlocks?: MempoolBlock[];
  live2hChart?: Live2HourChart[];
  mempool?: MempoolStats;
}

export interface WebSocketConnectionState {
  connected: boolean;
  connecting: boolean;
  error: string | null;
  lastMessage: number;
  messageCount: number;
  connectedAt: number | null;
  disconnectedAt: number | null;
  totalDataTransferred: number;
  hasEverConnected: boolean;
}

export interface WebSocketMessageData {
  id: string;
  timestamp: number;
  message: any;
  type: string;
}

export interface MempoolData {
  blocks: MempoolBlock[];
  mempoolBlocks: MempoolBlock[];
  stats: MempoolStats | null;
  fees: FeeStats | null;
  pendingTxCount: number;
  live2hChart: Live2HourChart[];
  messages: WebSocketMessageData[];
  connectionState: WebSocketConnectionState;
}