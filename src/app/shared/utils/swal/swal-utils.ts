import Swal from "sweetalert2"

const CPF_LENGTH = 11;

// Configura defaults globais para responsividade mobile-first.
// A classe 'app-swal' é definida em src/styles.scss.
const SwalApp = Swal.mixin({
    customClass: {
        popup: 'app-swal',
    },
});

export class SwalUtils {
    static showConfirmationDialog(title: string, text: string): Promise<boolean> {
        return SwalApp.fire({
            title: title,
            text: text,
            icon: 'warning',
            showCancelButton: true,
            showConfirmButton: true,
            confirmButtonText: 'Sim',
            cancelButtonText: 'Não'
        }).then((result) => {
            return result.isConfirmed;
        });
    }

    static showTextInputDialog(title: string, text: string, placeholder: string): Promise<string | null> {
        return SwalApp.fire({
            title,
            text,
            input: 'text',
            inputPlaceholder: placeholder,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Confirmar',
            cancelButtonText: 'Cancelar',
            inputValidator: (value) => {
                return value?.trim() ? null : 'Informe um valor para continuar.';
            },
        }).then((result) => {
            return result.isConfirmed ? String(result.value).trim() : null;
        });
    }

    static showCpfInputDialog(title: string, text: string): Promise<string | null> {
        return SwalApp.fire({
            title,
            text,
            input: 'text',
            inputPlaceholder: '000.000.000-00',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Confirmar',
            cancelButtonText: 'Cancelar',
            didOpen: () => {
                const input = Swal.getInput();
                if (!input) return;

                input.maxLength = 14;
                input.inputMode = 'numeric';
                input.autocomplete = 'off';
                input.addEventListener('input', () => {
                    input.value = SwalUtils.formatCpf(input.value);
                });
            },
            inputValidator: (value) => {
                const cpf = SwalUtils.onlyDigits(value ?? '');
                return cpf.length === CPF_LENGTH ? null : 'Informe um CPF válido.';
            },
            preConfirm: (value) => SwalUtils.onlyDigits(value ?? ''),
        }).then((result) => {
            return result.isConfirmed ? String(result.value).trim() : null;
        });
    }

    static showErrorMessage(message: string): void {
        Swal.close();
        setTimeout(() => {
            SwalApp.fire({
                icon: 'error',
                title: 'Erro',
                text: message,
            });
        });
    }

    static showInfoMessage(message: string): void {
        Swal.close();
        setTimeout(() => {
            SwalApp.fire({
                icon: 'info',
                title: 'Informação',
                text: message,
            });
        });
    }

    static showLoading(show: boolean): void {
        if (show) {
            if (Swal.isVisible()) return;

            SwalApp.fire({
                title: 'Carregando, favor aguarde...',
                allowOutsideClick: false,
                didOpen: () => Swal.showLoading()
            });
        } else {
            Swal.close();
        }
    }


    static showSuccessMessage(message: string): void {
        Swal.close();
        setTimeout(() => {
            SwalApp.fire({
                icon: 'success',
                title: 'Sucesso',
                text: message,
            });
        });
    }

    static showWarningMessage(message: string): void {
        Swal.close();
        setTimeout(() => {
            SwalApp.fire({
                icon: 'warning',
                title: 'Atenção',
                text: message,
            });
        });
    }

    private static onlyDigits(value: string): string {
        return value.replace(/\D/g, '').slice(0, CPF_LENGTH);
    }

    private static formatCpf(value: string): string {
        const digits = SwalUtils.onlyDigits(value);

        return digits
            .replace(/^(\d{3})(\d)/, '$1.$2')
            .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
            .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4');
    }
}
