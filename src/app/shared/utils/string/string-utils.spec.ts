import { StringUtils, EMPTY } from './string-utils';

describe('StringUtils', () => {
    it('EMPTY should be empty string', () => {
        expect(EMPTY).toBe('');
    });

    it('capitalizeWords should capitalize first letter of each word', () => {
        expect(StringUtils.capitalizeWords('hello world')).toBe('Hello World');
    });

    it('capitalizeWords should handle null/undefined', () => {
        expect(StringUtils.capitalizeWords(null as any)).toBe('');
    });

    it('format should return value for valid strings', () => {
        expect(StringUtils.format('test')).toBe('test');
    });

    it('format should return null for dash', () => {
        expect(StringUtils.format('-')).toBeNull();
    });

    it('format should return empty for falsy', () => {
        expect(StringUtils.format('')).toBe('');
    });

    it('isEmpty should return true for empty string', () => {
        expect(StringUtils.isEmpty('')).toBe(true);
    });

    it('isEmpty should return false for non-empty string', () => {
        expect(StringUtils.isEmpty('text')).toBe(false);
    });

    it('isNotEmpty should return truthy for non-empty string', () => {
        expect(StringUtils.isNotEmpty('text')).toBeTruthy();
    });

    it('isNotEmpty should return falsy for empty string', () => {
        expect(StringUtils.isNotEmpty('')).toBeFalsy();
    });

    it('isString should return true for string', () => {
        expect(StringUtils.isString('test')).toBe(true);
    });

    it('isString should return false for number', () => {
        expect(StringUtils.isString(123)).toBe(false);
    });

    it('removeSpecialsCharacter should remove special chars', () => {
        expect(StringUtils.removeSpecialsCharacter('123.456.789-00')).toBe('12345678900');
    });

    it('removeSpecialsCharacter should handle null', () => {
        expect(StringUtils.removeSpecialsCharacter(null as any)).toBe('');
    });

    it('toStringParam should convert number to string', () => {
        expect(StringUtils.toStringParam(123)).toBe('123');
    });

    it('toStringParam should convert boolean to string', () => {
        expect(StringUtils.toStringParam(true)).toBe('true');
    });
});
