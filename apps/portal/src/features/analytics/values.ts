// GA4 cuts event parameter values at 100 characters
export const clipValue = (value: string) => value.slice(0, 100);

export const NO_DATA = 'brak danych';

export const yesNo = (value: boolean) => (value ? 'tak' : 'nie');
