/* ECOPROT26 · interacciones de la landing page (sin dependencias propias). */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.classList.add('js');

  // Encabezado: sombra al desplazarse
  var header = document.getElementById('encabezado');

  var onScroll = function () {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    }
  };

  window.addEventListener('scroll', onScroll, {
    passive: true
  });

  onScroll();

  // Menú móvil: se cierra al elegir una opción
  var menu = document.getElementById('menu');

  if (menu) {
    menu.addEventListener('click', function (e) {
      var isLink = e.target.closest('.nav-link');
      var isOpen = menu.classList.contains('show');

      if (isLink && isOpen && window.bootstrap) {
        window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    });
  }

  // Fondo sólido del encabezado mientras el menú móvil está abierto
  if (menu && header) {
    menu.addEventListener('show.bs.collapse', function () {
      header.classList.add('menu-open');
    });

    menu.addEventListener('hidden.bs.collapse', function () {
      header.classList.remove('menu-open');
    });
  }

  // Servicios: cada tarjeta despliega su detalle con el plugin Collapse de Bootstrap
  // (data-bs-toggle="collapse"), que también sincroniza aria-expanded en su botón.

  // Animación de entrada al hacer scroll
  var items = document.querySelectorAll('.reveal');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.1
    });

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  // Galería: carrusel con scroll-snap (flechas, contador) y visor ampliado
  var gallery = document.querySelector('.gallery');

  if (gallery) {
    var track = gallery.querySelector('.gallery__track');
    var slides = Array.prototype.slice.call(track.querySelectorAll('.gallery__item'));
    var prevBtn = gallery.querySelector('[data-gallery-prev]');
    var nextBtn = gallery.querySelector('[data-gallery-next]');
    var status = gallery.querySelector('[data-gallery-status]');
    var total = slides.length;

    // Paso entre diapositivas = ancho de una + separación
    var getStep = function () {
      return slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth;
    };

    // Diapositivas completas visibles: (ancho visible + separación) / paso
    var getPerView = function (step) {
      var gap = step - slides[0].offsetWidth;
      return Math.max(1, Math.floor((track.clientWidth + gap + 1) / step) || 1);
    };

    var updateGallery = function () {
      var step = getStep();
      var first = Math.round(track.scrollLeft / step);
      var perView = getPerView(step);
      var last = Math.min(total, first + perView);
      var maxScroll = track.scrollWidth - track.clientWidth - 2;

      prevBtn.disabled = track.scrollLeft <= 2;
      nextBtn.disabled = track.scrollLeft >= maxScroll;
      status.textContent = (perView > 1 ? (first + 1) + '–' + last : last) + ' de ' + total;
    };

    var page = function (dir) {
      var step = getStep();
      var perView = getPerView(step);
      track.scrollBy({
        left: dir * step * perView,
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
    };

    var ticking = false;
    var onTrackScroll = function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(function () {
          updateGallery();
          ticking = false;
        });
      }
    };

    prevBtn.addEventListener('click', function () { page(-1); });
    nextBtn.addEventListener('click', function () { page(1); });
    track.addEventListener('scroll', onTrackScroll, { passive: true });
    window.addEventListener('resize', onTrackScroll);
    updateGallery();

    // Visor ampliado con <dialog>; sin soporte, el enlace abre la imagen
    var dialog = document.getElementById('visor');

    if (dialog && typeof dialog.showModal === 'function') {
      var links = slides.map(function (li) { return li.querySelector('.gallery__link'); });
      var lbImg = dialog.querySelector('[data-lightbox-img]');
      var lbTag = dialog.querySelector('[data-lightbox-tag]');
      var lbTitle = dialog.querySelector('[data-lightbox-title]');
      var lbCount = dialog.querySelector('[data-lightbox-count]');
      var current = 0;
      var opener = null;

      var show = function (index) {
        current = (index + total) % total;
        var link = links[current];
        var img = link.querySelector('img');
        var item = slides[current];

        lbImg.src = link.getAttribute('href');
        lbImg.alt = img.alt;
        lbImg.width = link.dataset.width;
        lbImg.height = link.dataset.height;
        lbTag.textContent = item.querySelector('.gallery__tag').textContent;
        lbTitle.textContent = item.querySelector('.gallery__title').textContent;
        lbCount.textContent = 'Fotografía ' + (current + 1) + ' de ' + total;
      };

      links.forEach(function (link, i) {
        link.addEventListener('click', function (e) {
          e.preventDefault();
          opener = link;
          show(i);
          dialog.showModal();
        });
      });

      dialog.querySelector('[data-lightbox-prev]').addEventListener('click', function () { show(current - 1); });
      dialog.querySelector('[data-lightbox-next]').addEventListener('click', function () { show(current + 1); });
      dialog.querySelector('[data-lightbox-close]').addEventListener('click', function () { dialog.close(); });

      dialog.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') {
          show(current - 1);
        } else if (e.key === 'ArrowRight') {
          show(current + 1);
        }
      });

      // Clic en el fondo oscuro (fuera de la foto y de los botones) cierra el visor
      dialog.addEventListener('click', function (e) {
        if (e.target === dialog || e.target.classList.contains('lightbox__inner')) {
          dialog.close();
        }
      });

      // Al cerrar: el foco vuelve a la miniatura de la foto vista y el carrusel la muestra
      dialog.addEventListener('close', function () {
        var target = links[current] || opener;
        lbImg.removeAttribute('src');
        if (target) {
          slides[current].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'auto' });
          target.focus({ preventScroll: true });
        }
      });
    }
  }

  // Año vigente en el pie de página
  var year = document.getElementById('anio');

  if (year) {
    year.textContent = new Date().getFullYear();
  }
})();
