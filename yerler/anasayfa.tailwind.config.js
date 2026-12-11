module.exports = {
  content: [__dirname + '/../index.html', __dirname + '/../assets/anasayfa.js', __dirname + '/../assets/zaman.js'],
  theme: { extend: {
    colors: { travertine: '#FAF8F4', sand: '#F1ECE2', olive: '#1C1E1B', terracotta: '#A85A3A', bronze: '#8A6B42', stone: '#6B6860' },
    fontFamily: { serif: ['"Cormorant Garamond"', 'Georgia', 'serif'], sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] }
  } }
};
