import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { TimeAgoPipe } from './time-ago.pipe';

describe('TimeAgoPipe', () => {
    let pipe: TimeAgoPipe;
    const fixedNow = new Date('2026-05-04T12:00:00Z').getTime();

    beforeEach(() => {
        pipe = new TimeAgoPipe();
        vi.useFakeTimers();
        vi.setSystemTime(fixedNow);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should return empty when value is null', () => {
        expect(pipe.transform(null)).toBe('');
    });

    it('should return empty when value is undefined', () => {
        expect(pipe.transform(undefined)).toBe('');
    });

    it('should return empty for invalid date string', () => {
        expect(pipe.transform('not-a-date')).toBe('');
    });

    it('should return "agora mesmo" for less than a minute', () => {
        const date = new Date(fixedNow - 30 * 1000);
        expect(pipe.transform(date)).toBe('agora mesmo');
    });

    it('should return minutes for less than an hour', () => {
        const date = new Date(fixedNow - 5 * 60 * 1000);
        expect(pipe.transform(date)).toBe('há 5 minutos');
    });

    it('should pluralize correctly for 1 minute', () => {
        const date = new Date(fixedNow - 60 * 1000);
        expect(pipe.transform(date)).toBe('há 1 minuto');
    });

    it('should return hours for less than a day', () => {
        const date = new Date(fixedNow - 3 * 60 * 60 * 1000);
        expect(pipe.transform(date)).toBe('há 3 horas');
    });

    it('should return days for less than a month', () => {
        const date = new Date(fixedNow - 2 * 24 * 60 * 60 * 1000);
        expect(pipe.transform(date)).toBe('há 2 dias');
    });

    it('should return months for less than a year', () => {
        const date = new Date(fixedNow - 60 * 24 * 60 * 60 * 1000);
        expect(pipe.transform(date)).toBe('há 2 meses');
    });

    it('should accept ISO string', () => {
        const isoString = new Date(fixedNow - 10 * 60 * 1000).toISOString();
        expect(pipe.transform(isoString)).toBe('há 10 minutos');
    });
});
