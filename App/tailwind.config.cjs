module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // small palette tweak to match app
        primary: {
          600: '#4F46E5'
        }
      }
    }
  },
  plugins: [],
};
