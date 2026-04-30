-- CreateTable
CREATE TABLE "Ticker" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "sector" TEXT,
    "industry" TEXT,
    "marketCap" REAL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Candle" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "tickerId" TEXT NOT NULL,
    "timeframe" TEXT NOT NULL,
    "openTime" DATETIME NOT NULL,
    "closeTime" DATETIME NOT NULL,
    "open" REAL NOT NULL,
    "high" REAL NOT NULL,
    "low" REAL NOT NULL,
    "close" REAL NOT NULL,
    "volume" REAL NOT NULL,
    "vwap" REAL,
    "candleType" TEXT,
    "isComplete" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Candle_tickerId_fkey" FOREIGN KEY ("tickerId") REFERENCES "Ticker" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Setup" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "tickerId" TEXT NOT NULL,
    "timeframe" TEXT NOT NULL,
    "detectedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "candleOpenTime" DATETIME NOT NULL,
    "comboString" TEXT NOT NULL,
    "setupType" TEXT NOT NULL,
    "direction" TEXT NOT NULL,
    "candleType" TEXT NOT NULL,
    "magnitudePct" REAL NOT NULL,
    "signalLevel" REAL NOT NULL,
    "currentPrice" REAL NOT NULL,
    "inForce" BOOLEAN NOT NULL DEFAULT false,
    "inForceTimeframe" TEXT,
    "mtfAlignment" TEXT,
    "atrValue" REAL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "triggeredAt" DATETIME,
    "triggeredPrice" REAL,
    CONSTRAINT "Setup_tickerId_fkey" FOREIGN KEY ("tickerId") REFERENCES "Ticker" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Alert" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "tickerId" TEXT NOT NULL,
    "setupId" INTEGER,
    "timeframe" TEXT NOT NULL,
    "alertType" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'info',
    "triggeredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "acknowledged" BOOLEAN NOT NULL DEFAULT false,
    "metadata" TEXT,
    CONSTRAINT "Alert_tickerId_fkey" FOREIGN KEY ("tickerId") REFERENCES "Ticker" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Alert_setupId_fkey" FOREIGN KEY ("setupId") REFERENCES "Setup" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Watchlist" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "isAlgo" BOOLEAN NOT NULL DEFAULT false,
    "algoRules" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "WatchlistTicker" (
    "watchlistId" INTEGER NOT NULL,
    "tickerId" TEXT NOT NULL,
    "addedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY ("watchlistId", "tickerId"),
    CONSTRAINT "WatchlistTicker_watchlistId_fkey" FOREIGN KEY ("watchlistId") REFERENCES "Watchlist" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "WatchlistTicker_tickerId_fkey" FOREIGN KEY ("tickerId") REFERENCES "Ticker" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ScannerView" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "filters" TEXT NOT NULL,
    "columns" TEXT NOT NULL,
    "sortBy" TEXT,
    "sortDir" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "BacktestRun" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT,
    "parameters" TEXT NOT NULL,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME NOT NULL,
    "universe" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "totalTrades" INTEGER,
    "winRate" REAL,
    "avgRR" REAL,
    "sharpeRatio" REAL,
    "maxDrawdown" REAL,
    "totalReturn" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME
);

-- CreateTable
CREATE TABLE "BacktestTrade" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "runId" INTEGER NOT NULL,
    "tickerId" TEXT NOT NULL,
    "timeframe" TEXT NOT NULL,
    "comboString" TEXT NOT NULL,
    "setupType" TEXT NOT NULL,
    "direction" TEXT NOT NULL,
    "entryDate" DATETIME NOT NULL,
    "entryPrice" REAL NOT NULL,
    "exitDate" DATETIME,
    "exitPrice" REAL,
    "stopLoss" REAL,
    "target" REAL,
    "pnlPct" REAL,
    "outcome" TEXT,
    CONSTRAINT "BacktestTrade_runId_fkey" FOREIGN KEY ("runId") REFERENCES "BacktestRun" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AIAnalysis" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "tickerId" TEXT NOT NULL,
    "setupId" INTEGER,
    "prompt" TEXT NOT NULL,
    "response" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "tokens" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AIAnalysis_tickerId_fkey" FOREIGN KEY ("tickerId") REFERENCES "Ticker" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Candle_tickerId_timeframe_openTime_idx" ON "Candle"("tickerId", "timeframe", "openTime");

-- CreateIndex
CREATE INDEX "Candle_candleType_idx" ON "Candle"("candleType");

-- CreateIndex
CREATE UNIQUE INDEX "Candle_tickerId_timeframe_openTime_key" ON "Candle"("tickerId", "timeframe", "openTime");

-- CreateIndex
CREATE INDEX "Setup_tickerId_timeframe_idx" ON "Setup"("tickerId", "timeframe");

-- CreateIndex
CREATE INDEX "Setup_setupType_direction_idx" ON "Setup"("setupType", "direction");

-- CreateIndex
CREATE INDEX "Setup_detectedAt_idx" ON "Setup"("detectedAt");

-- CreateIndex
CREATE INDEX "Setup_isActive_idx" ON "Setup"("isActive");

-- CreateIndex
CREATE INDEX "Alert_triggeredAt_idx" ON "Alert"("triggeredAt");

-- CreateIndex
CREATE INDEX "Alert_tickerId_idx" ON "Alert"("tickerId");

-- CreateIndex
CREATE INDEX "Alert_alertType_idx" ON "Alert"("alertType");

-- CreateIndex
CREATE INDEX "BacktestTrade_runId_idx" ON "BacktestTrade"("runId");

-- CreateIndex
CREATE INDEX "AIAnalysis_tickerId_idx" ON "AIAnalysis"("tickerId");

-- CreateIndex
CREATE INDEX "AIAnalysis_createdAt_idx" ON "AIAnalysis"("createdAt");
