export class PasswordUtils {
    static decodePassword(encodedPassword: string): string {
        try {
            return atob(encodedPassword);
        } catch (e) {
            console.error('Failed to decode password:', e);
            return '';
        }
    }

    static encodePassword(password: string): string {
        return btoa(password);
    }
}