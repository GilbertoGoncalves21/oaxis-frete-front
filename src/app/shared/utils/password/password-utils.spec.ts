import { PasswordUtils } from './password-utils';

describe('PasswordUtils', () => {
    it('encodePassword should encode to base64', () => {
        expect(PasswordUtils.encodePassword('password')).toBe(btoa('password'));
    });

    it('decodePassword should decode from base64', () => {
        const encoded = btoa('mySecret');
        expect(PasswordUtils.decodePassword(encoded)).toBe('mySecret');
    });

    it('encode then decode should return original', () => {
        const original = 'TestPass123!';
        const encoded = PasswordUtils.encodePassword(original);
        const decoded = PasswordUtils.decodePassword(encoded);
        expect(decoded).toBe(original);
    });

    it('decodePassword should return empty string on invalid input', () => {
        expect(PasswordUtils.decodePassword('%%%invalid%%')).toBe('');
    });
});
