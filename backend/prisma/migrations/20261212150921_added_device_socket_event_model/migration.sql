-- CreateTable
CREATE TABLE "SocketEvent" (
    "id" TEXT NOT NULL,
    "socket_id" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "event_data" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SocketEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SocketEvent_socket_id_key" ON "SocketEvent"("socket_id");

-- CreateIndex
CREATE INDEX "SocketEvent_socket_id_idx" ON "SocketEvent"("socket_id");

-- AddForeignKey
ALTER TABLE "SocketEvent" ADD CONSTRAINT "SocketEvent_socket_id_fkey" FOREIGN KEY ("socket_id") REFERENCES "Socket"("id") ON DELETE CASCADE ON UPDATE CASCADE;
