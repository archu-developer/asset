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
        },
    },
    plugins: [],
}
