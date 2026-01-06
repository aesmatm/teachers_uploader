/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // School Branding Colors
                'school-dark-green': '#0F3D2E',
                'school-green': '#1F6F54',
                'school-orange': '#FF8A00',
                'school-white': '#FFFFFF',
                'school-gray': '#F5F7F6',
            },
            fontFamily: {
                'cairo': ['Cairo', 'sans-serif'],
                'sans': ['Cairo', 'system-ui', 'sans-serif'],
            },
            backgroundImage: {
                'gradient-login': 'linear-gradient(135deg, #0F3D2E 0%, #1F6F54 50%, #FFFFFF 100%)',
                'gradient-login-animated': 'linear-gradient(-45deg, #0F3D2E, #1F6F54, #FFFFFF, #FF8A00)',
            },
            keyframes: {
                'gradient-shift': {
                    '0%, 100%': {
                        'background-position': '0% 50%',
                    },
                    '50%': {
                        'background-position': '100% 50%',
                    },
                },
                'float': {
                    '0%, 100%': {
                        transform: 'translateY(0px)',
                    },
                    '50%': {
                        transform: 'translateY(-10px)',
                    },
                },
                'slide-in-right': {
                    '0%': {
                        transform: 'translateX(100%)',
                        opacity: '0',
                    },
                    '100%': {
                        transform: 'translateX(0)',
                        opacity: '1',
                    },
                },
                'slide-in-left': {
                    '0%': {
                        transform: 'translateX(-100%)',
                        opacity: '0',
                    },
                    '100%': {
                        transform: 'translateX(0)',
                        opacity: '1',
                    },
                },
                'fade-in-up': {
                    '0%': {
                        transform: 'translateY(20px)',
                        opacity: '0',
                    },
                    '100%': {
                        transform: 'translateY(0)',
                        opacity: '1',
                    },
                },
                'scale-in': {
                    '0%': {
                        transform: 'scale(0.9)',
                        opacity: '0',
                    },
                    '100%': {
                        transform: 'scale(1)',
                        opacity: '1',
                    },
                },
                'bounce-subtle': {
                    '0%, 100%': {
                        transform: 'translateY(0)',
                    },
                    '50%': {
                        transform: 'translateY(-5px)',
                    },
                },
                'shimmer': {
                    '0%': {
                        'background-position': '-1000px 0',
                    },
                    '100%': {
                        'background-position': '1000px 0',
                    },
                },
                'glow-pulse': {
                    '0%, 100%': {
                        'box-shadow': '0 0 20px rgba(255, 138, 0, 0.4), 0 0 40px rgba(255, 138, 0, 0.2)',
                    },
                    '50%': {
                        'box-shadow': '0 0 30px rgba(255, 138, 0, 0.6), 0 0 60px rgba(255, 138, 0, 0.4)',
                    },
                },
                'glow-green': {
                    '0%, 100%': {
                        'box-shadow': '0 0 20px rgba(31, 111, 84, 0.4), 0 0 40px rgba(31, 111, 84, 0.2)',
                    },
                    '50%': {
                        'box-shadow': '0 0 30px rgba(31, 111, 84, 0.6), 0 0 60px rgba(31, 111, 84, 0.4)',
                    },
                },
                'wiggle': {
                    '0%, 100%': {
                        transform: 'rotate(0deg)',
                    },
                    '25%': {
                        transform: 'rotate(-5deg)',
                    },
                    '75%': {
                        transform: 'rotate(5deg)',
                    },
                },
                'heartbeat': {
                    '0%, 100%': {
                        transform: 'scale(1)',
                    },
                    '25%': {
                        transform: 'scale(1.1)',
                    },
                    '50%': {
                        transform: 'scale(1)',
                    },
                    '75%': {
                        transform: 'scale(1.05)',
                    },
                },
                'slide-up': {
                    '0%': {
                        transform: 'translateY(100%)',
                        opacity: '0',
                    },
                    '100%': {
                        transform: 'translateY(0)',
                        opacity: '1',
                    },
                },
                'zoom-in': {
                    '0%': {
                        transform: 'scale(0.8)',
                        opacity: '0',
                    },
                    '100%': {
                        transform: 'scale(1)',
                        opacity: '1',
                    },
                },
                'spin-slow': {
                    '0%': {
                        transform: 'rotate(0deg)',
                    },
                    '100%': {
                        transform: 'rotate(360deg)',
                    },
                },
                'ripple': {
                    '0%': {
                        transform: 'scale(0)',
                        opacity: '1',
                    },
                    '100%': {
                        transform: 'scale(4)',
                        opacity: '0',
                    },
                },
            },
            animation: {
                'gradient-shift': 'gradient-shift 8s ease infinite',
                'float': 'float 3s ease-in-out infinite',
                'slide-in-right': 'slide-in-right 0.5s ease-out',
                'slide-in-left': 'slide-in-left 0.5s ease-out',
                'fade-in-up': 'fade-in-up 0.6s ease-out',
                'scale-in': 'scale-in 0.3s ease-out',
                'bounce-subtle': 'bounce-subtle 2s ease-in-out infinite',
                'shimmer': 'shimmer 2s linear infinite',
                'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
                'glow-green': 'glow-green 2s ease-in-out infinite',
                'wiggle': 'wiggle 0.5s ease-in-out infinite',
                'heartbeat': 'heartbeat 1.5s ease-in-out infinite',
                'slide-up': 'slide-up 0.5s ease-out',
                'zoom-in': 'zoom-in 0.3s ease-out',
                'spin-slow': 'spin-slow 3s linear infinite',
                'ripple': 'ripple 0.6s ease-out',
            },
        },
    },
    plugins: [],
}