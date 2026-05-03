import { DateUtils } from './date-utils';

describe('DateUtils', () => {
    it('formatDate should format date to pt-BR string', () => {
        const result = DateUtils.formatDate(new Date(2025, 0, 15, 10, 30, 0));
        expect(result).toContain('15');
        expect(result).toContain('01');
        expect(result).toContain('2025');
    });

    it('formatDate should return empty for falsy input', () => {
        expect(DateUtils.formatDate(null as any)).toBe('');
    });

    it('isValidDate should return true for valid date', () => {
        expect(DateUtils.isValidDate('2025-01-15')).toBe(true);
    });

    it('isValidDate should return false for invalid date', () => {
        expect(DateUtils.isValidDate('not-a-date')).toBe(false);
    });

    it('isToday should return true for today', () => {
        expect(DateUtils.isToday(new Date())).toBe(true);
    });

    it('isToday should return false for yesterday', () => {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        expect(DateUtils.isToday(yesterday)).toBe(false);
    });

    it('isFutureDate should return true for tomorrow', () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        expect(DateUtils.isFutureDate(tomorrow)).toBe(true);
    });

    it('isPastDate should return true for yesterday', () => {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        expect(DateUtils.isPastDate(yesterday)).toBe(true);
    });

    it('stringToDate should convert valid string to Date', () => {
        const result = DateUtils.stringToDate('2025-06-15');
        expect(result).toBeInstanceOf(Date);
        expect(result!.getFullYear()).toBe(2025);
    });

    it('stringToDate should return null for invalid string', () => {
        expect(DateUtils.stringToDate('invalid')).toBeNull();
    });

    it('dateToString should return ISO date string', () => {
        const date = new Date(2025, 5, 15);
        expect(DateUtils.dateToString(date)).toBe('2025-06-15');
    });

    it('dateToString should return empty for invalid date', () => {
        expect(DateUtils.dateToString(null as any)).toBe('');
    });

    it('formatDateToISO should return ISO string', () => {
        const result = DateUtils.formatDateToISO(new Date(2025, 0, 15));
        expect(result).toContain('2025');
    });

    it('formatDateToISO should return empty for falsy', () => {
        expect(DateUtils.formatDateToISO(null as any)).toBe('');
    });

    it('formatDateTo should format with custom pattern', () => {
        const date = new Date(2025, 5, 15, 10, 30, 45);
        expect(DateUtils.formatDateTo(date, 'DD/MM/YYYY')).toBe('15/06/2025');
        expect(DateUtils.formatDateTo(date, 'YYYY-MM-DD')).toBe('2025-06-15');
        expect(DateUtils.formatDateTo(date, 'HH:mm:ss')).toBe('10:30:45');
    });

    it('formatDateTo should return empty for invalid date', () => {
        expect(DateUtils.formatDateTo(null as any, 'DD/MM/YYYY')).toBe('');
    });

    it('BR_DATE_FORMATS should have parse and display configs', () => {
        expect(DateUtils.BR_DATE_FORMATS.parse.dateInput).toBe('DD/MM/YYYY');
        expect(DateUtils.BR_DATE_FORMATS.display.dateInput).toBe('DD/MM/YYYY');
    });
});
