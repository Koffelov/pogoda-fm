'use strict';
(() => {
  const svg = document.querySelector('.host');
  const group = svg.querySelector('g');
  const picture = group.querySelector('image');
  const outline = group.querySelector('use');
  const cut = document.getElementById('cut');

  // Each frame has its own silhouette. Positions are in the original poster's 715 × 697 viewBox.
  const existing = {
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
  const additions = {
    berry: {
      width:640, height:620, x:156, scale:.978,
      path:`M1 623 L1 384 Q2 363 22 328 Q24 235 38 191 L65 137 Q70 127 114 140 L141 129
        Q155 125 180 152 L190 149 Q210 122 223 96 L240 75 L265 62 L294 40 L319 34
        L316 30 L339 32 L362 44 L379 41 Q425 44 450 80 L446 80 L455 120 L448 111
        L451 160 L444 156 Q465 211 432 246 L426 257 Q419 322 405 344 L405 355
        L423 379 Q435 369 464 373 L520 368 Q558 349 589 363 L632 386 L638 622 Z
        M39 603 L48 551 Q88 395 130 361 L173 316 L206 266 Q217 292 230 293
        L260 357 L270 388 L239 402 Q216 389 192 413 L158 432 L144 458 L116 492 L88 536 L74 558 Z
        M158 201 L163 186 L170 197 L194 201 L173 229 L163 240 L164 221 Z`
    },
    tilt: {
      width:640, height:608, x:168, scale:1.015,
      path:`M1 611 L1 469 L55 358 L61 285 Q59 257 80 237 Q95 209 111 216
        L113 204 Q101 145 136 116 L126 119 L141 100 L137 94 Q167 65 198 69
        L231 54 L249 58 Q278 43 309 74 L302 71 L327 109 L318 104 L334 152
        Q364 171 360 218 L357 219 L363 243 Q374 265 361 306 L378 339 L397 351
        Q414 359 431 357 L524 344 Q590 330 633 373 L639 610 Z
        M54 589 Q59 519 109 407 L155 317 Q178 327 204 331 L222 358 L239 375
        L247 391 Q206 386 171 405 L155 425 L142 448 L109 481 L79 534 L68 554 Z`
    },
    storm: {
      width:640, height:502, x:84, scale:1.23,
      path:`M0 503 L1 416 Q64 332 61 242 L60 207 L83 139 Q87 130 136 131 L124 115
        Q140 50 189 31 L182 30 L223 21 L241 8 L284 14 L306 19 Q357 7 391 76
        Q435 80 440 100 L468 129 Q493 152 516 197 L534 220 Q579 248 643 280 L643 372
        Q590 337 564 321 L515 294 Q471 266 443 257 L396 222 L384 233 Q378 308 356 334
        L401 338 Q480 317 525 349 L551 365 Q601 367 613 395 L642 401 L641 505 Z
        M94 381 Q130 307 153 245 L174 274 L192 275 L206 319 L219 347 L198 363 Q168 346 119 374 Z`
    },
    side: {
      width:640, height:672, x:93, scale:.911,
      path:`M0 674 L1 557 L46 470 Q53 424 76 429 L137 406 Q171 396 218 409
        L219 387 Q166 339 163 250 L151 228 L143 239 L149 209 L133 202 L140 177
        L134 180 Q139 131 162 103 L157 99 Q177 80 206 80 Q241 32 279 29 L311 9 L342 7
        L374 14 L389 11 L431 38 Q460 49 488 84 L483 89 L490 108 L479 101 L474 127
        L484 132 L456 158 L447 188 L433 199 L423 224 L428 253 Q422 328 371 389 L371 397
        L395 411 L481 427 Q519 430 551 462 L582 494 L631 583 L642 610 L642 673 Z`
    },
    think: {
      width:640, height:660, x:199, scale:.983,
      path:`M1 663 L1 321 Q6 275 21 266 L42 230 Q53 222 97 218 L101 189 L107 193
        Q120 165 128 139 Q141 108 176 95 L170 87 L190 87 Q218 63 241 76 L253 66
        L291 87 Q312 79 336 104 L333 99 Q366 123 371 166 L381 190 L379 224 L397 254
        L384 286 L373 306 L359 351 Q357 360 342 357 L325 407 L330 430 L385 426
        Q474 384 552 439 L605 463 L641 488 L641 663 Z
        M1 527 Q18 470 67 407 L78 385 L105 308 Q113 348 136 346 Q146 387 165 411
        L178 470 L124 485 Q99 464 37 502 Z`
    },
    wave: {
      width:640, height:540, x:52, scale:1.115,
      path:`M18 541 Q7 512 10 452 L15 362 L52 319 Q111 282 188 271 L184 219
        L167 185 Q141 184 137 174 Q176 157 192 110 L195 70 Q212 43 263 24
        Q309 1 329 14 Q369 39 389 78 L398 147 L427 216 L404 216
        Q360 281 354 260 L347 283 L380 272 Q430 280 461 306 L475 328 L494 335
        Q500 275 475 229 Q470 204 493 229 L525 289 L516 226 Q511 208 530 214
        Q545 218 552 288 L553 228 Q554 212 571 219 Q585 226 582 307 L600 267
        Q601 249 617 256 Q626 264 607 331 L598 398 L636 501 L640 543 Z
        M484 540 L476 495 L530 520 L535 542 Z`
    },
    laugh: {
      width:640, height:736, x:59, scale:.875,
      path:`M26 737 Q5 666 8 578 L20 504 L74 452 Q110 415 188 395 L283 375 L291 367
        L284 327 Q253 329 250 296 L211 282 Q236 251 254 209 L246 138 L256 111 L284 76
        L325 53 Q365 26 393 32 L410 40 L430 60 L485 98 L493 147 Q514 203 571 229
        L529 249 L494 283 Q503 341 460 387 Q529 398 589 428 Q621 451 633 526 L639 738 Z`
    },
    piggy: {
      width:640, height:652, x:135, scale:.976,
      path:`M67 655 L78 594 L64 569 Q2 571 2 533 L1 288 Q7 252 36 264 L65 286
        Q99 275 151 296 L182 266 L164 231 Q149 193 165 157 L151 161 L174 139 L174 129
        L209 118 L249 96 L265 75 L272 89 L287 77 L301 94 L341 98 L379 113
        Q427 140 437 186 L430 205 L432 235 L423 261 Q423 291 408 309 L405 328 L389 334
        L372 395 L466 418 L504 432 L559 475 L597 500 L636 551 L639 656 Z`
    },
    point: {
      width:644, height:750, x:127, scale:.879,
      path:`M15 752 Q19 693 60 695 L72 501 Q88 461 122 421 Q165 378 216 381 L212 356
        Q181 358 165 315 L152 260 L137 226 L139 187 L132 193 Q130 156 164 142 L157 143
        L187 121 L214 116 L246 99 L273 107 L306 94 L330 102 Q359 94 375 126 L378 132
        Q417 147 422 207 L413 268 L417 296 L403 307 Q396 344 388 332 L382 376
        Q400 381 403 402 L483 405 L529 422 Q613 491 619 560 L631 664 L627 750 Z`
    },
    pout: {
      width:376, height:262, x:-192, scale:2.463,
      path:`M76 263 Q79 202 109 184 Q145 158 199 152 L202 143 L194 124 L191 83
        Q193 58 220 55 Q237 31 268 39 L284 36 Q320 39 317 91 L307 130
        Q316 137 293 155 L280 183 L312 187 L346 216 Q361 235 365 263 Z`
    },
    listen: {
      width:380, height:268, x:-224, scale:2.566,
      path:`M85 270 Q87 199 148 171 L188 155 L199 150 L195 129 L199 101
        Q198 77 223 71 L234 60 L259 57 L277 62 Q315 60 318 96 L313 136
        Q330 154 322 180 L376 207 L376 247 L365 242 L371 270 Z`
    },
    stare: {
      width:640, height:632, x:81, scale:1.035,
      path:`M11 634 L30 527 Q68 489 93 451 L125 427 Q166 401 220 390 L211 353
        L211 316 Q187 315 176 273 Q171 256 188 248 L169 207 Q159 178 172 147
        L161 155 L176 132 L194 118 L207 102 L223 104 L259 86 L275 72 L274 60
        L290 72 L315 80 L349 86 Q400 85 439 151 L447 180 L435 221 L433 250
        L420 286 L414 313 L396 322 L378 370 Q460 375 518 394 L578 447 L617 487
        Q632 526 639 590 L639 634 Z`
    },
    focus: {
      width:358, height:266, x:-86, scale:2.655,
      path:`M22 267 L37 244 L61 209 L72 185 Q93 157 144 151 L153 144 L149 131
        Q136 131 128 94 L128 70 Q137 42 162 40 L182 37 Q209 33 219 62 L218 97
        L209 120 L207 147 Q240 149 268 181 L286 212 L292 267 Z`
    }
  };

  const frames = { ...existing, ...additions };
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
    // Give returning visitors a new portrait immediately, even mid-cycle.
    const expanded = state.count !== ids.length;
    if (expanded || !pool.length) pool = ids.slice();
    const choices = (expanded ? Object.keys(additions) : pool).filter(id => id !== state.last);
    const next = choices[Math.floor(Math.random() * choices.length)];
    memory = { count: ids.length, last: next, left: pool.filter(id => id !== next) };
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
