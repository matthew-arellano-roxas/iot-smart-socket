import { UpdateSocketInput } from '@/api/schemas/socket.schema.js';

export type UpdateSocketResponse = {
  id: string;
} & UpdateSocketInput;
