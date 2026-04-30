export type Timeframe = 'monthly' | 'weekly' | 'daily' | '60m' | '30m' | '15m'

export const TIMEFRAME_ORDER: Timeframe[] = [
  'monthly',
  'weekly',
  'daily',
  '60m',
  '30m',
  '15m',
]

export const TIMEFRAME_LABELS: Record<Timeframe, string> = {
  monthly: 'M',
  weekly: 'W',
  daily: 'D',
  '60m': '60m',
  '30m': '30m',
  '15m': '15m',
}

export type CandleType = '1' | '2U' | '2D' | '3'

export type Direction = 'bullish' | 'bearish' | 'neutral'

export interface RawCandle {
  tickerId: string
  timeframe: Timeframe
  openTime: Date
  closeTime: Date
  open: number
  high: number
  low: number
  close: number
  volume: number
  vwap?: number
  isComplete: boolean
}

export interface ClassifiedCandle extends RawCandle {
  candleType: CandleType
  prevHigh: number
  prevLow: number
}

export type ComboSequence = CandleType[]

export type ComboString = string

export interface DetectedCombo {
  sequence: ComboSequence
  comboString: ComboString
  length: number
  currentType: CandleType
  prevType: CandleType
}

export type SetupCategory =
  | 'reversal'
  | 'continuation'
  | 'broadening'
  | 'inside_out'

export interface StratSetup {
  tickerId: string
  timeframe: Timeframe
  detectedAt: Date
  candleOpenTime: Date
  combo: DetectedCombo
  setupType: SetupCategory
  direction: Direction
  magnitudePct: number
  signalLevel: number
  currentPrice: number
  atr?: number
  inForce: boolean
  inForceTimeframe?: Timeframe
  mtfAlignment: MTFAlignment
}

export type MTFSnapshot = Partial<Record<Timeframe, CandleType>>

export interface MTFAlignment {
  snapshot: MTFSnapshot
  alignedTimeframes: Timeframe[]
  score: number
  isFullyAligned: boolean
}

export interface InForceContext {
  isInForce: boolean
  qualifyingTimeframe?: Timeframe
  qualifyingType?: CandleType
  direction?: Direction
  forceHighLevel?: number
  forceLowLevel?: number
}

export type SortableColumn =
  | 'ticker'
  | 'timeframe'
  | 'comboString'
  | 'setupType'
  | 'direction'
  | 'magnitudePct'
  | 'currentPrice'
  | 'volume'
  | 'mtfScore'
  | 'detectedAt'
  | 'sector'

export interface ScannerFilter {
  timeframes: Timeframe[]
  setupTypes: SetupCategory[]
  directions: Direction[]
  sectors: string[]
  minMagnitudePct: number
  maxMagnitudePct: number
  inForceOnly: boolean
  mtfAlignedOnly: boolean
  minMtfScore: number
  watchlistId?: number
  comboPatterns: ComboString[]
  minVolume?: number
  minMarketCap?: number
}

export const DEFAULT_FILTER: ScannerFilter = {
  timeframes: ['daily', 'weekly', 'monthly'],
  setupTypes: [],
  directions: [],
  sectors: [],
  minMagnitudePct: 0,
  maxMagnitudePct: 100,
  inForceOnly: false,
  mtfAlignedOnly: false,
  minMtfScore: 0,
  comboPatterns: [],
}

export interface ColumnConfig {
  key: string
  label: string
  visible: boolean
  width: number
  order: number
  sortable: boolean
}

export const DEFAULT_COLUMNS: ColumnConfig[] = [
  { key: 'ticker', label: 'Ticker', visible: true, width: 80, order: 0, sortable: true },
  { key: 'sector', label: 'Sector', visible: true, width: 120, order: 1, sortable: true },
  { key: 'timeframe', label: 'TF', visible: true, width: 60, order: 2, sortable: true },
  { key: 'comboString', label: 'Combo', visible: true, width: 100, order: 3, sortable: true },
  { key: 'setupType', label: 'Setup', visible: true, width: 110, order: 4, sortable: true },
  { key: 'direction', label: 'Dir', visible: true, width: 80, order: 5, sortable: true },
  { key: 'magnitudePct', label: 'Magnitude', visible: true, width: 130, order: 6, sortable: true },
  { key: 'signalLevel', label: 'Signal', visible: true, width: 90, order: 7, sortable: false },
  { key: 'currentPrice', label: 'Price', visible: true, width: 90, order: 8, sortable: true },
  { key: 'mtfScore', label: 'MTF', visible: true, width: 70, order: 9, sortable: true },
  { key: 'inForce', label: 'In Force', visible: true, width: 80, order: 10, sortable: true },
  { key: 'detectedAt', label: 'Detected', visible: true, width: 110, order: 11, sortable: true },
]

export interface ScannerViewConfig {
  id?: number
  name: string
  filters: ScannerFilter
  columns: ColumnConfig[]
  sortBy: SortableColumn
  sortDir: 'asc' | 'desc'
}

export type AlertType =
  | 'new_setup'
  | 'signal_break'
  | 'mtf_alignment'
  | 'simultaneous_break'

export interface LiveAlert {
  id: number
  tickerId: string
  timeframe: Timeframe
  alertType: AlertType
  comboString?: ComboString
  setupType?: SetupCategory
  direction?: Direction
  magnitudePct?: number
  message: string
  severity: 'info' | 'warning' | 'high'
  triggeredAt: Date
}

export interface BacktestParameters {
  startDate: Date
  endDate: Date
  universe: string
  timeframes: Timeframe[]
  setupFilters: Partial<ScannerFilter>
  entryRule: 'on_signal' | 'on_open_next_bar'
  exitRule: 'next_2_or_3' | 'fixed_rr' | 'time_based'
  riskRewardTarget: number
  stopAtrMultiple: number
  positionSizing: 'fixed' | 'equal_risk'
}

export interface BacktestTradeResult {
  tickerId: string
  timeframe: Timeframe
  comboString: ComboString
  entryDate: Date
  entryPrice: number
  exitDate?: Date
  exitPrice?: number
  pnlPct?: number
  outcome: 'win' | 'loss' | 'open'
}

export interface BacktestResult {
  runId: number
  totalTrades: number
  winRate: number
  avgRR: number
  sharpeRatio: number
  maxDrawdownPct: number
  totalReturnPct: number
  tradesPerMonth: number
  bestTrade: number
  worstTrade: number
  trades: BacktestTradeResult[]
}

export interface AIExplainRequest {
  setup: StratSetup
  mtfContext: MTFAlignment
  recentCandles: ClassifiedCandle[]
  includeOptions?: boolean
}

export interface SectorStat {
  name: string
  setupCount: number
  bullishCount: number
  bearishCount: number
  neutralCount: number
  inForceCount: number
  topTickers: string[]
}
