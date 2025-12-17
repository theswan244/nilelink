import React from 'react';
interface SelectOption {
    value: string;
    label: string;
}
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    options: SelectOption[];
    helperText?: string;
    error?: string;
    fullWidth?: boolean;
}
export declare const Select: React.FC<SelectProps>;
export {};
//# sourceMappingURL=Select.d.ts.map