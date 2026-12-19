import { z } from 'zod';
import { MqttTopicParams } from '@/integrations/mqtt/types/topic-params.types.js';

export type TopicRoute<TSchema extends z.ZodType = z.ZodType> = {
  schema: TSchema;
  handler: ((params: MqttTopicParams, payload: z.infer<TSchema>) => void | Promise<void>) | null;
};

export function defineRoute<TSchema extends z.ZodType>(
  schema: TSchema,
  handler: ((params: MqttTopicParams, payload: z.infer<TSchema>) => void | Promise<void>) | null,
): TopicRoute<TSchema> {
  return { schema, handler };
}
