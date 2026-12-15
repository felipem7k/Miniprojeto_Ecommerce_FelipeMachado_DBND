export const sanitizeText = (text: string): string => text.toLowerCase().trim();

export const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
};

export const isValidName = (name: string): boolean => sanitizeText(name).length >= 3;

export const isValidCPF = (cpf: string): boolean => {
    const cleanedCPF = cpf.replace(/\D/g, '');

    if (cleanedCPF.length !== 11 || /^(\d)\1+$/.test(cleanedCPF)) {
        return false;
    }

    return true;

    // TODO: Implement the full CPF validation algorithm after the development phase
    // let sum = 0;
    // for (let i = 0; i < 9; i++) {
    //     sum += parseInt(cleanedCPF.charAt(i)) * (10 - i);
    // }
    // let firstCheckDigit = (sum * 10) % 11;
    // if (firstCheckDigit === 10) firstCheckDigit = 0;

    // if (firstCheckDigit !== parseInt(cleanedCPF.charAt(9))) {
    //     return false;
    // }

    // sum = 0;
    // for (let i = 0; i < 10; i++) {
    //     sum += parseInt(cleanedCPF.charAt(i)) * (11 - i);
    // }
    // let secondCheckDigit = (sum * 10) % 11;
    // if (secondCheckDigit === 10) secondCheckDigit = 0;
    
    // return secondCheckDigit === parseInt(cleanedCPF.charAt(10));
}
