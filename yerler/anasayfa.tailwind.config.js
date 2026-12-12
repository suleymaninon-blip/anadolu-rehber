module.exports = {
  content: [__dirname + '/../index.html', __dirname + '/../assets/anasayfa.js', __dirname + '/../assets/zaman.js'],
  theme: { extend: {
    colors: { travertine: '#FAF8F4', sand: '#F1ECE2', olive: '#2B2722', terracotta: '#87652C', bronze: '#A8803F', stone: '#6B6860' },
    fontFamily: { serif: ['"Cormorant Garamond"', 'Georgia', 'serif'], sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] }
  } }
};
