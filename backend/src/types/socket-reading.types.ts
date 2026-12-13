import { z } from 'zod';

const BucketIntervalSchema = z.enum([
  '1 minute',
  '5 minutes',
  '15 minutes',
  '1 hour',
  '1 day',
  '1 month',
]);
const TimestampSchema = z.iso.datetime({ offset: true });

export const DeviceReadingPeriodSchema = z.enum(['hour', 'day', 'week', 'month']);
/** Relative time range available to device socket history queries. */
export type DeviceReadingPeriod = z.infer<typeof DeviceReadingPeriodSchema>;

export const GetDeviceSocketReadingsQuerySchema = z
  .object({
    from: TimestampSchema.optional(),
    to: TimestampSchema.optional(),
    interval: BucketIntervalSchema.optional(),
    period: DeviceReadingPeriodSchema.optional(),
  })
  .refine(
    ({ from, to }) => !from || !to || new Date(from).getTime() <= new Date(to).getTime(),
    {
      message: '`from` must be earlier than or equal to `to`.',
      path: ['from'],
    },
  )
  .refine(({ period, from, to }) => !period || (!from && !to), {
    message: 'Use either `period` or the `from` and `to` range.',
    path: ['period'],
  });
