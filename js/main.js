$(function () {
    $('#hjg').fullpage({
        anchors: ['menu1', 'menu2', 'menu3', 'menu4'],
        navigation: true,
        navigationPosition: 'left',
        navigationTooltips: ['영역1', '영역2', '영역3', '영역4'],
        keyboardScrolling: false,
        autoScrolling: true,
        fitToSection: true,
        scrollingSpeed: 700,
        responsiveWidth: 768, // 768px 미만(모바일)에서 일반 스크롤로 자동 전환
        afterLoad: function (anchorLink, index) {
            if (index > 1) {
                $('header').removeClass('on');
            } else {
                $('header').addClass('on');
            }
        }
    });


    $('.main2-2 img').on('mouseenter', function () {
        $('.bg2').addClass('on');
    }).on('mouseleave', function () {
        $('.bg2').removeClass('on');
    });

    const $modal = $('#slide2-2');
    const $backdrop = $('#slideBackdrop');
    const $track = $('.gallery-track');
    const $originalCards = $('.gallery-card').toArray();

    let isCloned = false;
    let isLooping = false;
    let isPausedByHover = false;
    let rafId = null;
    let posX = 0;
    let loopWidth = 0;
    const speed = 1.2;

    function setFullpageScroll(allow) {
        try {
            if (typeof fullpage_api !== 'undefined' && typeof fullpage_api.setAllowScrolling === 'function') {
                fullpage_api.setAllowScrolling(allow);
                fullpage_api.setKeyboardScrolling(allow);
            } else if ($.fn && $.fn.fullpage && typeof $.fn.fullpage.setAllowScrolling === 'function') {
                $.fn.fullpage.setAllowScrolling(allow);
            }
        } catch (err) {
            console.log('fullPage 스크롤 제어 스킵:', err);
        }
    }

    function setupInfiniteLoop() {
        if (!$originalCards.length) return;

        $track.find('.is-clone').remove();

        const gap = parseFloat($track.css('gap')) || 0;
        let singleSetWidth = 0;

        $originalCards.forEach(function (card) {
            singleSetWidth += $(card).outerWidth() + gap;
            const $clone = $(card).clone(true).addClass('is-clone');
            $track.append($clone);
        });

        loopWidth = singleSetWidth;
        isCloned = true;
    }

    function normalizePos() {
        if (!loopWidth) return;
        if (posX >= loopWidth) {
            posX -= loopWidth;
        } else if (posX < 0) {
            posX += loopWidth;
        }
    }

    function stepLoop() {
        if (!isLooping) return;

        if (!isPausedByHover) {
            posX += speed;
            normalizePos();
            $track.css('transform', `translate3d(${-posX}px, 0, 0)`);
        }

        rafId = requestAnimationFrame(stepLoop);
    }

    function startLoop() {
        if (!isCloned) {
            setupInfiniteLoop();
        }
        isLooping = true;
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(stepLoop);
    }

    function stopLoop() {
        isLooping = false;
        cancelAnimationFrame(rafId);
    }

    function openSlide() {
        posX = 0;
        isPausedByHover = false;
        $modal.addClass('is-open').attr('aria-hidden', 'false');
        $backdrop.addClass('is-open');
        setFullpageScroll(false);
        startLoop();
    }

    function closeSlide() {
        $modal.removeClass('is-open').attr('aria-hidden', 'true');
        $backdrop.removeClass('is-open');
        stopLoop();
        setFullpageScroll(true);
    }

    $('.main2-2, .main2-mobile-btn').on('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        openSlide();
    });

    $track.on('mouseenter', function () {
        isPausedByHover = true;
    }).on('mouseleave', function () {
        isPausedByHover = false;
    });

    $('.gallery-next, .gallery-prev').on('click', function () {
        if (!$originalCards.length) return;
        const gap = parseFloat($track.css('gap')) || 0;
        const cardStep = $($originalCards[0]).outerWidth() + gap;
        posX += $(this).hasClass('gallery-next') ? cardStep : -cardStep;
        normalizePos();
        $track.css('transform', `translate3d(${-posX}px, 0, 0)`);
    });

    $modal.on('wheel', function (e) {
        if (!$modal.hasClass('is-open')) return;
        e.preventDefault();
        const deltaY = e.originalEvent.deltaY;
        posX += deltaY > 0 ? 70 : -70;
        normalizePos();
        $track.css('transform', `translate3d(${-posX}px, 0, 0)`);
    });

    $(window).on('resize', function () {
        if ($modal.hasClass('is-open')) {
            setupInfiniteLoop();
            normalizePos();
        }
    });

    $('.gallery-close, #slideBackdrop').on('click', closeSlide);

    $(document).on('keydown', function (e) {
        if (e.key === 'Escape' && $modal.hasClass('is-open')) {
            closeSlide();
        }
    });

    // 영역3: 기존 배경 전환 호환 유지
    const $main3Bgs = $('.main3-bg');
    $('.main3-zone').on('mouseenter', function () {
        const idx = $(this).data('index');
        $main3Bgs.removeClass('is-active').eq(idx).addClass('is-active');
    });
    $('.m3-panel').first().addClass('is-active');

    $('.m3-panel').on('click', function () {
        if (window.innerWidth > 1024) return;
        const $panel = $(this);
        const alreadyActive = $panel.hasClass('is-active');

        $('.m3-panel').removeClass('is-active');
        if (!alreadyActive) {
            $panel.addClass('is-active');
        }
    });
});