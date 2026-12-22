-- CreateTable
CREATE TABLE "analytics_visitors" (
    "id" TEXT NOT NULL,
    "visitorId" TEXT NOT NULL,
    "firstVisitAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastVisitAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "analytics_visitors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics_sessions" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "visitorId" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastActivityAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "landingPage" TEXT NOT NULL,
    "referrer" TEXT,
    "source" TEXT NOT NULL DEFAULT 'Direct',
    "medium" TEXT,
    "campaign" TEXT,
    "deviceType" TEXT NOT NULL DEFAULT 'Desktop',
    "browser" TEXT NOT NULL DEFAULT 'Other',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analytics_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics_page_views" (
    "id" TEXT NOT NULL,
    "visitorId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "pageType" TEXT NOT NULL DEFAULT 'other',
    "productId" TEXT,
    "viewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analytics_page_views_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "analytics_visitors_visitorId_key" ON "analytics_visitors"("visitorId");

-- CreateIndex
CREATE INDEX "analytics_visitors_firstVisitAt_idx" ON "analytics_visitors"("firstVisitAt");

-- CreateIndex
CREATE INDEX "analytics_visitors_lastVisitAt_idx" ON "analytics_visitors"("lastVisitAt");

-- CreateIndex
CREATE UNIQUE INDEX "analytics_sessions_sessionId_key" ON "analytics_sessions"("sessionId");

-- CreateIndex
CREATE INDEX "analytics_sessions_visitorId_idx" ON "analytics_sessions"("visitorId");

-- CreateIndex
CREATE INDEX "analytics_sessions_startedAt_idx" ON "analytics_sessions"("startedAt");

-- CreateIndex
CREATE INDEX "analytics_sessions_lastActivityAt_idx" ON "analytics_sessions"("lastActivityAt");

-- CreateIndex
CREATE INDEX "analytics_sessions_source_idx" ON "analytics_sessions"("source");

-- CreateIndex
CREATE INDEX "analytics_sessions_deviceType_idx" ON "analytics_sessions"("deviceType");

-- CreateIndex
CREATE INDEX "analytics_page_views_visitorId_idx" ON "analytics_page_views"("visitorId");

-- CreateIndex
CREATE INDEX "analytics_page_views_sessionId_idx" ON "analytics_page_views"("sessionId");

-- CreateIndex
CREATE INDEX "analytics_page_views_path_idx" ON "analytics_page_views"("path");

-- CreateIndex
CREATE INDEX "analytics_page_views_viewedAt_idx" ON "analytics_page_views"("viewedAt");

-- CreateIndex
CREATE INDEX "analytics_page_views_productId_idx" ON "analytics_page_views"("productId");

-- CreateIndex
CREATE INDEX "analytics_page_views_pageType_idx" ON "analytics_page_views"("pageType");

-- AddForeignKey
ALTER TABLE "analytics_sessions" ADD CONSTRAINT "analytics_sessions_visitorId_fkey" FOREIGN KEY ("visitorId") REFERENCES "analytics_visitors"("visitorId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analytics_page_views" ADD CONSTRAINT "analytics_page_views_visitorId_fkey" FOREIGN KEY ("visitorId") REFERENCES "analytics_visitors"("visitorId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analytics_page_views" ADD CONSTRAINT "analytics_page_views_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "analytics_sessions"("sessionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analytics_page_views" ADD CONSTRAINT "analytics_page_views_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;
