export const sanitizeText = (text: string): string => text.toLowerCase().trim();

export const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
};

export const isValidName = (name: string): boolean => sanitizeText(name).length >= 3;
