import { createServer } from 'node:http';
import { env } from '@/config/env.js';
import { app } from '@/app.js';
import { io } from '@/integrations/socket-io/server.js';
import '@/integrations/mqtt/index.js';

const server = createServer(app);
io.attach(server);

server.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
});
