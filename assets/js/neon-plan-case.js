/* Open the same composition that is shown at this screen width. */
const narrowScreen = window.matchMedia('(max-width: 730px)');
const responsiveImageLinks = Array.from(
  document.querySelectorAll('[data-mobile-href]'),
  link => ({ link, wideImage: link.href })
);

function updateImageLinks() {
  responsiveImageLinks.forEach(({ link, wideImage }) => {
    link.href = narrowScreen.matches ? link.dataset.mobileHref : wideImage;
  });
}

updateImageLinks();
narrowScreen.addEventListener('change', updateImageLinks);
