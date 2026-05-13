import { StorageService } from './storage.service';

describe('StorageService', () => {
    let service: StorageService;

    beforeEach(() => {
        localStorage.clear();
        service = new StorageService();
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('should store and retrieve serializable values', () => {
        service.set('user', { id: '1', name: 'Oaxis' });
        expect(service.get('user')).toEqual({ id: '1', name: 'Oaxis' });
    });

    it('should support primitive values', () => {
        service.set('count', 42);
        service.set('active', true);
        service.set('label', 'hello');

        expect(service.get<number>('count')).toBe(42);
        expect(service.get<boolean>('active')).toBe(true);
        expect(service.get<string>('label')).toBe('hello');
    });

    it('should return null for missing keys', () => {
        expect(service.get('missing')).toBeNull();
    });

    it('should return null when stored value is not valid JSON', () => {
        localStorage.setItem('corrupt', 'not-json{');
        expect(service.get('corrupt')).toBeNull();
    });

    it('should remove a single key', () => {
        service.set('keep', 1);
        service.set('drop', 2);

        service.remove('drop');

        expect(service.get('keep')).toBe(1);
        expect(service.get('drop')).toBeNull();
    });

    it('should clear all stored values', () => {
        service.set('a', 1);
        service.set('b', 2);

        service.clear();

        expect(service.get('a')).toBeNull();
        expect(service.get('b')).toBeNull();
    });
});
