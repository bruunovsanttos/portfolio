export function getCarouselState(scrollLeft, scrollWidth, viewportWidth) {
    const maxScroll = Math.max(0, scrollWidth - viewportWidth);
    return {
        atStart: scrollLeft <= 1,
        atEnd: scrollLeft >= maxScroll - 1,
    };
}

export function shouldShowContactHint(scrollY, documentHeight, viewportHeight) {
    const scrollableHeight = documentHeight - viewportHeight;
    return scrollableHeight > 0 && scrollY > scrollableHeight / 2;
}
