'use strict';
(() => {
  const svg = document.querySelector('.host');
  const group = svg.querySelector('g');
  const picture = group.querySelector('image');
  const outline = group.querySelector('use');
  const cut = document.getElementById('cut');

  // Each frame has its own silhouette. Positions are in the original poster's 715 × 697 viewBox.
  const frames = {
    original: {
      width:715, height:697, x:0, scale:1, path:cut.getAttribute('d')
    },
    smile: {
      width:800, height:660, x:73, scale:.941,
      path:`M16 662 Q18 572 46 524 L80 463 Q105 424 132 412 Q186 380 242 373
        L236 325 Q222 324 212 296 Q194 268 197 259 L206 256 L197 240 L200 246
        Q182 212 187 178 L184 184 L190 164 L186 169 Q187 141 203 120 L190 126
        Q206 107 231 101 L225 98 L255 86 L247 85 Q263 74 284 73 L280 69 L303 60
        L300 50 L309 60 L318 48 L316 60 Q332 51 350 64 L360 62 Q409 71 426 95
        L437 99 Q484 126 486 171 L479 158 Q493 188 481 226 L475 252 L468 270
        Q465 288 456 299 L448 320 Q446 329 432 330 L423 368 Q456 370 524 394
        Q554 398 587 426 Q644 458 678 512 Q697 535 717 549 Q755 610 772 661 Z`
    },
    summer: {
      width:820, height:800, x:25, scale:.804,
      path:`M22 802 Q22 756 50 731 L68 711 Q55 702 52 676 L89 623 L124 560
        Q176 451 206 451 Q235 429 277 422 Q301 405 344 406 Q323 386 327 351
        L329 318 Q306 313 302 277 Q279 284 261 276 Q253 269 269 262 Q298 243 318 209
        L326 163 L327 116 Q350 83 389 61 L437 37 Q481 14 511 24 Q557 38 590 81
        Q613 111 613 158 L611 197 L617 206 L616 224 Q638 273 657 298 Q666 311 628 305
        Q595 364 573 366 L566 365 L558 388 Q696 408 747 452 Q783 522 795 625
        Q808 675 817 802 Z M152 802 Q179 753 214 724 L248 715 L236 802 Z`
    },
    oh: {
      width:820, height:664, x:14, scale:.895,
      path:`M0 664 L1 615 Q24 608 37 575 L82 521 Q103 478 133 460 L177 437
        Q236 422 317 419 L307 382 Q294 376 291 357 L273 343 L270 328 L267 340
        L258 309 L257 283 Q236 230 249 178 L246 178 Q258 136 298 107 L292 109
        L340 73 L330 74 Q350 61 377 62 L362 58 L420 62 Q458 47 484 53 L476 47
        Q498 48 516 55 L539 48 L534 56 Q562 51 594 82 L608 86 L604 91
        Q632 102 643 141 L632 129 Q666 180 639 228 L636 220 Q632 242 614 257
        Q621 276 599 342 L594 361 Q586 391 565 397 L571 442 Q642 452 687 481
        Q753 552 766 614 L794 666 Z`
    },
    wings: {
      width:608, height:658, x:90, scale:.992,
      path:`M114 660 L116 614 Q63 586 43 572 L25 551 L21 488 L38 452 L59 380
        Q67 357 89 335 Q128 283 161 271 L236 259 L226 220 Q209 216 195 175
        L193 152 L200 143 Q187 118 197 93 L184 80 L187 55 L181 61 Q193 42 212 39
        L204 33 L217 35 L245 15 L243 19 Q264 5 293 8 L310 5 L325 14
        Q350 4 380 20 L377 16 L395 39 Q425 60 428 91 L424 89 L424 130
        L418 150 L420 167 L408 193 L401 198 Q398 218 386 220 L369 267
        Q487 295 514 326 Q574 380 583 427 Q580 455 599 483 L606 608
        Q579 651 541 659 Z`
    },
    facepalm: {
      width:344, height:266, x:33, scale:2.64,
      path:`M78 267 Q85 226 96 168 L95 149 L101 130 L89 123 L84 123 L73 115
        Q63 94 89 73 L105 60 Q116 47 142 50 Q163 53 165 78
        L168 94 Q172 90 172 106 L171 146 Q217 151 249 174 Q261 185 274 223
        Q281 259 278 268 Z`
    },
    clouds: {
      width:820, height:790, x:46, scale:.854,
      path:`M2 792 L1 704 L59 620 Q106 541 174 517 Q220 503 258 519 L298 524 L335 517
        L344 485 L331 466 Q310 445 304 408 Q284 400 265 344 L259 322 L255 334
        Q255 304 258 288 Q241 259 266 217 L256 228 Q265 198 298 179 L291 180
        Q314 140 341 129 L339 122 L355 116 Q383 87 430 85 L421 81 L455 89
        L478 104 L488 98 L519 115 Q571 135 567 184 L574 201 L570 212 L581 268
        L577 257 Q596 278 574 332 L562 352 Q564 400 547 404 L536 442 L512 478
        L509 534 L522 554 Q671 563 750 615 L765 646 L812 702 L818 792 Z`
    }
  };

  const key = 'pogoda-fm:portraits-v1';
  const ids = Object.keys(frames);
  let memory;
  function readState() {
    for (const store of ['localStorage', 'sessionStorage']) {
      try {
        const saved = JSON.parse(window[store].getItem(key));
        if (saved && ids.includes(saved.last) && Array.isArray(saved.left)) return saved;
      } catch {}
    }
    return memory || { last: 'original', left: [] };
  }

  function reserveNext() {
    const state = readState();
    let pool = [...new Set(state.left.filter(id => ids.includes(id) && id !== state.last))];
    if (!pool.length) pool = ids.slice();
    const choices = pool.filter(id => id !== state.last);
    const next = choices[Math.floor(Math.random() * choices.length)];
    memory = { last: next, left: pool.filter(id => id !== next) };
    for (const store of ['localStorage', 'sessionStorage']) {
      try { window[store].setItem(key, JSON.stringify(memory)); break; } catch {}
    }
    return next;
  }

  function display(id) {
    const {width, height, x, scale, path} = frames[id];
    const y = id === 'original' ? 0 : 702 - height * scale;
    const src = id === 'original' ? 'host.png' : 'hosts/' + id + '.webp';
    group.setAttribute('visibility', 'hidden');
    svg.dataset.frame = id;
    cut.setAttribute('d', path);
    group.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + scale + ')');
    outline.setAttribute('stroke-width', 22 / scale);
    picture.setAttribute('width', width);
    picture.setAttribute('height', height);
    picture.onload = () => group.setAttribute('visibility', 'visible');
    picture.onerror = () => {
      if (id !== 'original') display('original');
    };
    picture.setAttribute('href', src);
  }
  display(reserveNext());
  window.addEventListener('pageshow', event => {
    if (event.persisted) display(reserveNext());
  });
})();
