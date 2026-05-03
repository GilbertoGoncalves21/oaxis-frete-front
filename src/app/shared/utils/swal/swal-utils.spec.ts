import { SwalUtils } from './swal-utils';

describe('SwalUtils', () => {
    it('should have showConfirmationDialog method', () => {
        expect(typeof SwalUtils.showConfirmationDialog).toBe('function');
    });

    it('should have showErrorMessage method', () => {
        expect(typeof SwalUtils.showErrorMessage).toBe('function');
    });

    it('should have showCpfInputDialog method', () => {
        expect(typeof SwalUtils.showCpfInputDialog).toBe('function');
    });

    it('should have showInfoMessage method', () => {
        expect(typeof SwalUtils.showInfoMessage).toBe('function');
    });

    it('should have showLoading method', () => {
        expect(typeof SwalUtils.showLoading).toBe('function');
    });

    it('should have showSuccessMessage method', () => {
        expect(typeof SwalUtils.showSuccessMessage).toBe('function');
    });

    it('should have showWarningMessage method', () => {
        expect(typeof SwalUtils.showWarningMessage).toBe('function');
    });
});
