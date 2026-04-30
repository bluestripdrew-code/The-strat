export const SP500_TICKERS = [
  'AAPL', 'MSFT', 'AMZN', 'NVDA', 'GOOGL', 'GOOG', 'META', 'TSLA', 'BRK.B', 'UNH',
  'JNJ', 'JPM', 'V', 'XOM', 'PG', 'MA', 'HD', 'CVX', 'LLY', 'MRK',
  'ABBV', 'PEP', 'AVGO', 'KO', 'COST', 'BAC', 'MCD', 'TMO', 'CSCO', 'WMT',
  'ACN', 'ABT', 'CRM', 'TXN', 'NKE', 'NEE', 'DHR', 'VZ', 'ADBE', 'CMCSA',
  'DIS', 'PM', 'LIN', 'INTC', 'BMY', 'AMGN', 'RTX', 'HON', 'ORCL', 'QCOM',
  'IBM', 'CAT', 'SBUX', 'GS', 'MS', 'BLK', 'LOW', 'T', 'SPGI', 'INTU',
  'ELV', 'AMD', 'DE', 'AMAT', 'CVS', 'GE', 'ADP', 'GILD', 'MDT', 'SYK',
  'ISRG', 'TJX', 'CI', 'BKNG', 'CB', 'ZTS', 'MO', 'SO', 'DUK', 'C',
  'PLD', 'BSX', 'REGN', 'F', 'GM', 'ETN', 'ADI', 'NSC', 'WM', 'CME',
  'ITW', 'AON', 'MMM', 'APD', 'KLAC', 'PNC', 'USB', 'SHW', 'HUM', 'EW',
]

export const POPULAR_ETFS = [
  'SPY', 'QQQ', 'IWM', 'DIA', 'XLK', 'XLF', 'XLV', 'XLE', 'XLI', 'XLY',
  'XLP', 'XLU', 'XLB', 'XLRE', 'XLC', 'GLD', 'SLV', 'TLT', 'HYG', 'LQD',
  'VXX', 'UVXY', 'SQQQ', 'TQQQ', 'SPXU', 'UPRO',
]

export const SECTOR_MAP: Record<string, string[]> = {
  Technology: ['AAPL', 'MSFT', 'NVDA', 'GOOGL', 'GOOG', 'META', 'AVGO', 'CSCO', 'TXN', 'ADBE', 'INTC', 'ORCL', 'QCOM', 'IBM', 'AMD', 'AMAT', 'ADI', 'KLAC', 'CRM', 'ACN'],
  'Health Care': ['UNH', 'JNJ', 'LLY', 'MRK', 'ABBV', 'TMO', 'ABT', 'BMY', 'AMGN', 'CVS', 'GILD', 'MDT', 'SYK', 'ISRG', 'CI', 'ZTS', 'BSX', 'REGN', 'EW', 'HUM'],
  Financials: ['JPM', 'V', 'MA', 'BAC', 'GS', 'MS', 'BLK', 'SPGI', 'CB', 'PNC', 'USB', 'CME', 'AON', 'C'],
  'Consumer Discretionary': ['AMZN', 'TSLA', 'HD', 'MCD', 'NKE', 'LOW', 'TJX', 'BKNG', 'F', 'GM'],
  'Consumer Staples': ['PG', 'KO', 'WMT', 'PEP', 'COST', 'PM', 'MO', 'SBUX'],
  Energy: ['XOM', 'CVX'],
  Industrials: ['RTX', 'HON', 'CAT', 'GE', 'DE', 'NSC', 'ETN', 'WM', 'ITW', 'MMM'],
  Utilities: ['NEE', 'SO', 'DUK'],
  'Real Estate': ['PLD'],
  Materials: ['LIN', 'APD', 'SHW'],
  'Communication Services': ['CMCSA', 'DIS', 'VZ', 'T'],
}

export const POLYGON_TF_MAP: Record<string, { multiplier: number; timespan: string }> = {
  monthly: { multiplier: 1, timespan: 'month' },
  weekly: { multiplier: 1, timespan: 'week' },
  daily: { multiplier: 1, timespan: 'day' },
  '60m': { multiplier: 60, timespan: 'minute' },
  '30m': { multiplier: 30, timespan: 'minute' },
  '15m': { multiplier: 15, timespan: 'minute' },
}
