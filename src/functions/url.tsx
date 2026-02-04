export function generateURL(
    whiteNumbers: (number | null)[] | undefined,
    redNumbers: (number | null)[] | undefined,
    requiredWhites: number[] = [],
    pattern: boolean[] = []
): string {
    let base = '';
    if (whiteNumbers && whiteNumbers.length > 0) {
        base += '?whites=' + whiteNumbers.filter(n => n !== null).join(',');
    }
    if (redNumbers && redNumbers.length > 0) {
        base += (base ? '&' : '?') + 'reds=' + redNumbers.filter(n => n !== null).join(',');
    }
    if (requiredWhites.length > 0) {
        base += (base ? '&' : '?') + 'required=' + requiredWhites.join(',');
    }
    if (pattern.length > 0) {
        base += (base ? '&' : '?') + 'pattern=' + pattern.map(v => v ? '1' : '0').join(',');
    }
    return base;
}