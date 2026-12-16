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

  // Desplegables (menú móvil y detalle de servicios).
  // Sustituye al plugin Collapse de Bootstrap: usa sus mismas clases
  // (.collapse, .collapsing, .show, .collapsed) y su marcado data-bs-toggle="collapse".
  var DURATION = 350;

  var setTriggers = function (panel, open) {
    document.querySelectorAll('[data-bs-toggle="collapse"][aria-controls="' + panel.id + '"]').forEach(function (btn) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.classList.toggle('collapsed', !open);
    });
  };

  var toggleCollapse = function (panel, open) {
    var isOpen = panel.classList.contains('show');

    if (open === undefined) {
      open = !isOpen;
    }

    if (open === isOpen || panel.classList.contains('collapsing')) {
      return;
    }

    setTriggers(panel, open);
    panel.dispatchEvent(new CustomEvent(open ? 'collapse:show' : 'collapse:hide'));

    var done = function () {
      panel.classList.remove('collapsing');
      panel.classList.add('collapse');
      panel.classList.toggle('show', open);
      panel.style.height = '';
      panel.dispatchEvent(new CustomEvent(open ? 'collapse:shown' : 'collapse:hidden'));
    };

    if (reduceMotion) {
      done();
      return;
    }

    // Anima la altura entre 0 y la del contenido
    var from = open ? 0 : panel.getBoundingClientRect().height;
    panel.classList.remove('collapse', 'show');
    panel.classList.add('collapsing');
    panel.style.height = from + 'px';
    panel.getBoundingClientRect(); // fuerza el reflujo antes de animar
    panel.style.height = (open ? panel.scrollHeight : 0) + 'px';
    window.setTimeout(done, DURATION);
  };

  document.querySelectorAll('[data-bs-toggle="collapse"]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));

      if (panel) {
        toggleCollapse(panel);
      }
    });
  });

  // Menú móvil: se cierra al elegir una opción o con Esc;
  // el encabezado tiene fondo sólido mientras está abierto
  var menu = document.getElementById('menu');

  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target.closest('.nav-link') && menu.classList.contains('show')) {
        toggleCollapse(menu, false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('show')) {
        toggleCollapse(menu, false);
        document.querySelector('[aria-controls="menu"]').focus();
      }
    });

    if (header) {
      menu.addEventListener('collapse:show', function () {
        header.classList.add('menu-open');
      });

      menu.addEventListener('collapse:hidden', function () {
        header.classList.remove('menu-open');
      });
    }
  }

  // Menú: resalta la sección visible (sustituye a Scrollspy de Bootstrap)
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('#menu .nav-link[href^="#"]'));
  var spyTargets = navLinks.map(function (link) {
    return document.querySelector(link.getAttribute('href'));
  });

  var updateSpy = function () {
    var offset = (header ? header.offsetHeight : 0) + 24;
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    var current = -1;

    spyTargets.forEach(function (section, i) {
      if (section && section.getBoundingClientRect().top <= offset) {
        current = i;
      }
    });

    if (atBottom) {
      current = spyTargets.length - 1;
    }

    navLinks.forEach(function (link, i) {
      var active = i === current;
      link.classList.toggle('active', active);

      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  var spyTicking = false;

  window.addEventListener('scroll', function () {
    if (!spyTicking) {
      spyTicking = true;
      window.requestAnimationFrame(function () {
        updateSpy();
        spyTicking = false;
      });
    }
  }, {
    passive: true
  });

  updateSpy();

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
