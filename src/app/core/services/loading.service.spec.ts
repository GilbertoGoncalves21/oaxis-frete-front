import { LoadingService } from './loading.service';

describe('LoadingService', () => {
    let service: LoadingService;

    beforeEach(() => {
        service = new LoadingService();
    });

    it('should start with isLoading false', () => {
        expect(service.isLoading()).toBe(false);
    });

    it('should be loading after start()', () => {
        service.start();
        expect(service.isLoading()).toBe(true);
    });

    it('should remain loading when multiple start() calls stack and only one stop() is called', () => {
        service.start();
        service.start();
        service.stop();
        expect(service.isLoading()).toBe(true);
    });

    it('should stop loading when balanced start()/stop() calls complete', () => {
        service.start();
        service.start();
        service.stop();
        service.stop();
        expect(service.isLoading()).toBe(false);
    });

    it('should not go below zero when stop() is called more than start()', () => {
        service.stop();
        service.stop();
        expect(service.isLoading()).toBe(false);

        service.start();
        expect(service.isLoading()).toBe(true);
    });

    it('should clear pending counter on reset()', () => {
        service.start();
        service.start();
        service.start();
        service.reset();
        expect(service.isLoading()).toBe(false);
    });
});
