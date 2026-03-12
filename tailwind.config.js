/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#f0f7ff',
                    100: '#e0efff',
                    200: '#b9dbfe',
                    300: '#7cc0fd',
                    400: '#36a1fa',
                    500: '#0055A5', // Bajaj Blue
                    600: '#004c94',
                    700: '#003d77',
                    800: '#003363',
                    900: '#002a52',
                    950: '#001a33',
                }
            },
            fontFamily: {
                display: ['Outfit', 'sans-serif'],
                sans: ['Inter', 'sans-serif'],
            },
            borderRadius: {
                'xl': '12px',
                '2xl': '16px',
            },
            boxShadow: {
                'premium': '0 1px 3px 0 rgb(0 0 0 / 0.04), 0 6px 24px -4px rgb(0 0 0 / 0.06)',
                'elevated': '0 4px 16px -2px rgb(0 0 0 / 0.08), 0 12px 40px -6px rgb(0 0 0 / 0.06)',
            },
        },
    },
    plugins: [],
}
