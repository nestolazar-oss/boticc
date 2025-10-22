const gifs = {
  hug: [
    'https://media.tenor.com/UWanchTck8YAAAAC/hug.gif',
    'https://media.tenor.com/G7-OJ5bOCEMAAAAC/anime-hug.gif',
    'https://media.tenor.com/fUOXhJ5YpqIAAAAC/hug-love.gif',
    'https://media.tenor.com/9LK6XEbhxCgAAAAC/anime-hug-cuddle.gif',
    'https://media.tenor.com/SOth1kD7v-sAAAAC/anime-hug-cute.gif',
    'https://media.tenor.com/T_r2p6GoWbwAAAAC/hug-anime.gif',
    'https://media.tenor.com/Y0r21Zd0T-wAAAAC/anime-cuddle.gif',
    'https://media.tenor.com/dzAqvN4JZd0AAAAC/anime-hug.gif',
    'https://media.tenor.com/3j_TDj1lN4YAAAAC/anime-hug.gif',
    'https://media.tenor.com/K-4OiySSbpcAAAAC/anime-hug-crying.gif'
  ],
  
  kiss: [
    'https://media.tenor.com/ZUjNLW7pCCsAAAAC/kiss.gif',
    'https://media.tenor.com/B_zMnahGEUQAAAAC/anime-kiss.gif',
    'https://media.tenor.com/2kbcSZYT7-gAAAAC/anime-love.gif',
    'https://media.tenor.com/qQZgR3tCqw4AAAAC/anime-kiss-cute.gif',
    'https://media.tenor.com/h0UVKeCNFScAAAAC/anime-love-kiss.gif',
    'https://media.tenor.com/k7-tn2nShNgAAAAC/anime-kiss.gif',
    'https://media.tenor.com/T4IxZ7AlNfQAAAAC/kiss-anime-kiss.gif',
    'https://media.tenor.com/rq_w3gQJol4AAAAC/anime-kiss.gif',
    'https://media.tenor.com/I1FRpwrmIAMAAAAC/kiss-kissing.gif',
    'https://media.tenor.com/J0ckYtsTZxAAAAAC/anime-kiss.gif'
  ],
  
  ship: [
    'https://media.tenor.com/LHJHgZfNM-gAAAAC/love-heart.gif',
    'https://media.tenor.com/tJUMXPtj9LIAAAAC/love-hearts.gif',
    'https://media.tenor.com/0NVDNV4hwKUAAAAC/hearts-love.gif',
    'https://media.tenor.com/p_jJQxCZqh0AAAAC/anime-love.gif',
    'https://media.tenor.com/ILvI8EjvY-gAAAAC/love-anime.gif',
    'https://media.tenor.com/VJPq0e3YCnEAAAAC/anime-couple.gif',
    'https://media.tenor.com/7iXQ7DFWJMEAAAAC/couple-anime.gif',
    'https://media.tenor.com/yut8UbL0NNYAAAAC/anime-love.gif',
    'https://media.tenor.com/G-YPgVlnVLQAAAAC/love-anime.gif',
    'https://media.tenor.com/Ep2KjZRUhF4AAAAC/anime-cute.gif'
  ]
};

function getRandomGif(category) {
  const categoryGifs = gifs[category] || gifs.hug;
  return categoryGifs[Math.floor(Math.random() * categoryGifs.length)];
}

module.exports = {
  gifs,
  getRandomGif
};
