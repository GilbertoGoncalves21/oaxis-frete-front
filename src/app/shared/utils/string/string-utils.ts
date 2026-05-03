export const EMPTY: string = '';

export class StringUtils {
    static capitalizeWords(value: string) {
        return value?.replace(/(?:^|\s)\S/g, (value) => value.toUpperCase()) ?? EMPTY;
    }

    static format(value: string): string | null {
        return value ? (value === '-' ? null : value) : EMPTY;
    }

    static isEmpty(value: string): boolean {
        return !this.isNotEmpty(value);
    }

    static isNotEmpty(value: string): boolean | string {
        return value && this.isString(value) && value.trim() && value.trim().length > 0;
    }

    static isString(value: unknown): boolean {
        return typeof value === 'string' || value instanceof String;
    }

    static removeSpecialsCharacter(value: string): string {
        return value?.replace(/[|\/\\.,:;\-\s`´]/g, EMPTY) ?? EMPTY;
    }

    static toStringParam(param: string | number | boolean) {
        return `${param}`;
    }
}
