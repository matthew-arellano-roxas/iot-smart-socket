import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { storeReadingsMock, emitMock } = vi.hoisted(() => ({
  storeReadingsMock: vi.fn(),
  emitMock: vi.fn(),
}));

vi.mock('@/features/sockets/socket-reading.service.js', () => ({
  storeSocketReadings: storeReadingsMock,
}));
vi.mock('@/integrations/socket-io/server.js', () => ({
  io: { to: vi.fn(() => ({ emit: emitMock })) },
}));

type ReadingHandler = typeof import('../../../src/integrations/mqtt/handlers/handleElectricReadings.js').handleElectricReadings;

const params = {
  topic: '/data/devices/device-1/sockets/socket-1/electric',
  deviceId: 'device-1',
  socketId: 'socket-1',
};
const payload = { voltage: 220, current: 0.4, power: 88, kwh: 12.5 };

describe('handleElectricReadings', () => {
  let handleElectricReadings: ReadingHandler;

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.resetModules();
    vi.clearAllMocks();
    storeReadingsMock.mockResolvedValue(1);
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    ({ handleElectricReadings } = await import(
      '../../../src/integrations/mqtt/handlers/handleElectricReadings.js'
    ));
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('bulk-writes readings when the per-socket batch reaches 50', async () => {
    for (let index = 0; index < 49; index += 1) {
      await handleElectricReadings(params, payload);
    }

    expect(storeReadingsMock).not.toHaveBeenCalled();

    await handleElectricReadings(params, payload);

    expect(storeReadingsMock).toHaveBeenCalledOnce();
    expect(storeReadingsMock).toHaveBeenCalledWith(
      'socket-1',
      expect.arrayContaining([
        expect.objectContaining({
          voltage: 220,
          current: 0.4,
          power: 88,
          kwh: 12.5,
          timestamp: expect.any(Date),
        }),
      ]),
    );
    expect(storeReadingsMock.mock.calls[0][1]).toHaveLength(50);
    expect(emitMock).toHaveBeenCalledTimes(50);
  });

  it('flushes a partial batch every five seconds', async () => {
    await handleElectricReadings(params, payload);
    expect(storeReadingsMock).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(5_000);

    expect(storeReadingsMock).toHaveBeenCalledOnce();
    expect(storeReadingsMock.mock.calls[0][1]).toHaveLength(1);
  });

  it('keeps a failed batch buffered and retries it on the next timer flush', async () => {
    const failure = new Error('Database unavailable');
    storeReadingsMock.mockRejectedValueOnce(failure).mockResolvedValueOnce(50);

    for (let index = 0; index < 49; index += 1) {
      await handleElectricReadings(params, payload);
    }
    await expect(handleElectricReadings(params, payload)).rejects.toBe(failure);

    await vi.advanceTimersByTimeAsync(5_000);

    expect(storeReadingsMock).toHaveBeenCalledTimes(2);
    expect(storeReadingsMock.mock.calls[1][1]).toHaveLength(50);
  });
});
