const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.navigation');

if (menuToggle && navigation) {
    const closeMenu = () => {
        navigation.classList.remove('is-open');
        menuToggle.classList.remove('is-active');
        menuToggle.setAttribute('aria-expanded', 'false');
    };

    menuToggle.addEventListener('click', () => {
        const isOpen = navigation.classList.toggle('is-open');
        menuToggle.classList.toggle('is-active', isOpen);
        menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navigation.querySelectorAll('.navigation-link').forEach((link) => {
        link.addEventListener('click', closeMenu);
    });
}

/* Header: esconde ao rolar para baixo, reaparece ao rolar para cima.
   Suspenso durante a navegação por clique no menu (ver isNavScrolling
   mais abaixo) — senão o próprio scroll programático da animação até
   a seção esconde o header no meio do caminho. */

const header = document.querySelector('.header');
let isNavScrolling = false;

if (header) {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const updateHeader = () => {
        const currentScrollY = window.scrollY;
        const menuIsOpen = navigation && navigation.classList.contains('is-open');

        if (isNavScrolling || currentScrollY <= 10 || menuIsOpen) {
            header.classList.remove('header-hidden');
        } else if (currentScrollY > lastScrollY) {
            header.classList.add('header-hidden');
        } else {
            header.classList.remove('header-hidden');
        }

        lastScrollY = currentScrollY;
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateHeader);
            ticking = true;
        }
    }, { passive: true });
}

/* Navegação: indicador animado do link ativo, scroll customizado com
   easing e detecção da seção visível — em vez de troca instantânea de
   classe e do salto/scroll nativo do navegador. */

const navigationList = document.querySelector('.navigation-list');
const navigationIndicator = document.querySelector('.navigation-indicator');
const navigationLinks = Array.from(document.querySelectorAll('.navigation-link[href^="#"]'));

const moveIndicatorTo = (link) => {
    if (!navigationIndicator || !navigationList) return;

    const listRect = navigationList.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();

    navigationIndicator.style.width = `${linkRect.width}px`;
    navigationIndicator.style.transform = `translateX(${linkRect.left - listRect.left}px)`;
};

/* Seções sem link no menu (Triagem, FAQ, Depoimentos, Localização):
   nenhum link fica ativo e o indicador recolhe (largura 0) — em vez de
   continuar marcando a última seção com link, o que indicaria o lugar
   errado da página. */

const hideIndicator = () => {
    if (navigationIndicator) navigationIndicator.style.width = '0px';
};

const setActiveLink = (targetId) => {
    let activeLink = null;

    navigationLinks.forEach((link) => {
        const isActive = link.getAttribute('href') === `#${targetId}`;
        link.classList.toggle('is-active', isActive);
        if (isActive) activeLink = link;
    });

    if (activeLink) {
        moveIndicatorTo(activeLink);
    } else {
        hideIndicator();
    }
};

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);

/* Duração proporcional à distância, não fixa — com duração fixa, seções
   mais distantes (Sobre) são percorridas na mesma janela de tempo que
   seções próximas (Especialidades), o que faz o scroll parecer mais
   rápido quanto maior a rolagem. SCROLL_SPEED foi calibrado para que a
   distância Hero → Especialidades (~1000ms, ajuste anterior) mantenha
   a mesma sensação de velocidade em qualquer distância. */

const MIN_SCROLL_DURATION = 500;
const MAX_SCROLL_DURATION = 1400;
const SCROLL_SPEED = 0.8; // pixels por milissegundo

const getScrollDuration = (distance) => Math.min(
    MAX_SCROLL_DURATION,
    Math.max(MIN_SCROLL_DURATION, Math.abs(distance) / SCROLL_SPEED),
);

/* O CSS define `scroll-behavior: smooth` no <html> (base.css). Isso faz o
   navegador tentar suavizar cada chamada de scrollTo() do rAF por conta
   própria, brigando com o easing manual — o resultado é um scroll que
   segura e solta em vez de fluir. Por isso o comportamento nativo é
   desligado enquanto a animação customizada roda, e restaurado ao final. */

const scrollToSection = (target) => {
    const root = document.documentElement;
    const nativeScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';

    isNavScrolling = true;
    if (header) header.classList.remove('header-hidden');

    const startY = window.scrollY;
    const headerHeight = header ? header.offsetHeight : 0;
    const targetY = target.getBoundingClientRect().top + startY - headerHeight;
    const distance = targetY - startY;
    const duration = getScrollDuration(distance);
    let startTime = null;

    const step = (timestamp) => {
        if (startTime === null) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);

        window.scrollTo(0, startY + distance * easeInOutCubic(progress));

        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            root.style.scrollBehavior = nativeScrollBehavior;
            isNavScrolling = false;
        }
    };

    window.requestAnimationFrame(step);
};

navigationLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
        const target = document.getElementById(link.getAttribute('href').slice(1));

        if (!target) return;

        event.preventDefault();
        setActiveLink(target.id);
        scrollToSection(target);
    });
});

/* Atalhos da seção Especialidades — mesma rolagem suave dos links do
   header, mas sem afetar o link ativo do menu principal */

const specialtiesShortcutLinks = Array.from(document.querySelectorAll('.specialties-shortcut[href^="#"]'));

specialtiesShortcutLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
        const target = document.getElementById(link.getAttribute('href').slice(1));

        if (!target) return;

        event.preventDefault();
        scrollToSection(target);
    });
});

/* Também atualiza o link ativo pela posição de rolagem, não só pelo clique.
   Observa TODAS as seções (não só as que têm link no menu) para saber
   quando o usuário saiu de uma seção com link — ver setActiveLink. */

const observedSections = Array.from(document.querySelectorAll('main section[id]'));

if (observedSections.length && navigationIndicator && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
        /* Suspenso durante a rolagem por clique — senão as seções
           intermediárias (ex.: Especialidades, a caminho de Sobre) disparam
           o observer e movem o indicador para lá antes do scroll terminar
           no destino real, causando o "vai e volta" visual. */
        if (isNavScrolling) return;

        const mostVisible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (mostVisible) setActiveLink(mostVisible.target.id);
    }, {
        rootMargin: '-40% 0px -55% 0px',
        threshold: 0,
    });

    observedSections.forEach((section) => sectionObserver.observe(section));
}

/* FAQ: acordeão de pergunta única aberta por vez — abrir um item fecha
   qualquer outro que já estivesse aberto. A altura de abertura é medida
   aqui (scrollHeight do conteúdo real) e aplicada como max-height inline,
   em vez de depender só do CSS — ver comentário em .faq-answer no
   faq.css sobre por que o truque só-CSS (grid-template-rows) deixava uma
   fresta da resposta visível mesmo fechada em alguns navegadores. */

const faqItems = Array.from(document.querySelectorAll('.faq-item'));

const closeFaqItem = (item) => {
    item.classList.remove('is-open');
    const button = item.querySelector('.faq-question');
    if (button) button.setAttribute('aria-expanded', 'false');
    const answer = item.querySelector('.faq-answer');
    if (answer) answer.style.maxHeight = '';
};

const openFaqItem = (item) => {
    item.classList.add('is-open');
    const button = item.querySelector('.faq-question');
    if (button) button.setAttribute('aria-expanded', 'true');
    const answer = item.querySelector('.faq-answer');
    const answerInner = item.querySelector('.faq-answer-inner');
    if (answer && answerInner) answer.style.maxHeight = `${answerInner.scrollHeight}px`;
};

/* Analytics (Umami): registra só a ABERTURA de uma pergunta — por isso
   via JS e não pelo atributo data-umami-event no HTML, que contaria
   também o clique de fechar. O texto da pergunta vai como propriedade
   para o painel mostrar quais dúvidas são mais consultadas. A checagem
   de window.umami evita erro se o script de analytics não carregar
   (bloqueador de anúncios, rede lenta). */

const trackFaqOpen = (button) => {
    if (typeof window.umami?.track !== 'function') return;

    const questionText = button.querySelector('.faq-question-text');
    const question = (questionText ? questionText.textContent : '').replace(/\s+/g, ' ').trim();

    window.umami.track('faq-abertura', { pergunta: question });
};

faqItems.forEach((item) => {
    const button = item.querySelector('.faq-question');
    if (!button) return;

    button.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');

        faqItems.forEach(closeFaqItem);

        if (!isOpen) {
            openFaqItem(item);
            trackFaqOpen(button);
        }
    });
});

/* Depoimentos: carrossel com scroll-snap nativo — o "arrastar" já vem de
   graça do scroll do navegador (touch e trackpad). Os dots representam
   GRUPOS de 3 depoimentos (não um por cartão) — a cada 3 cartões novos,
   1 dot novo (9 cartões = 3 dots). Os botões prev/next avançam um grupo
   inteiro por vez, alinhado ao mesmo dot. O cartão do MEIO de cada grupo
   é o alvo do scroll: como 3 cartões cabem por vez no desktop, centralizar
   o do meio mostra o trio inteiro de uma vez. */

const testimonialsTrack = document.querySelector('.testimonials-track');

if (testimonialsTrack) {
    const testimonialCards = Array.from(testimonialsTrack.querySelectorAll('.testimonial-card'));
    const testimonialsDots = Array.from(document.querySelectorAll('.testimonials-dot'));
    const testimonialsPrev = document.querySelector('.testimonials-nav-prev');
    const testimonialsNext = document.querySelector('.testimonials-nav-next');
    const TESTIMONIALS_GROUP_SIZE = 3;

    const setActiveTestimonialDot = (groupIndex) => {
        testimonialsDots.forEach((dot, dotIndex) => {
            const isActive = dotIndex === groupIndex;
            dot.classList.toggle('is-active', isActive);
            dot.setAttribute('aria-selected', String(isActive));
        });
    };

    const scrollToTestimonialGroup = (groupIndex) => {
        const middleOffset = Math.floor(TESTIMONIALS_GROUP_SIZE / 2);
        const targetIndex = Math.min(groupIndex * TESTIMONIALS_GROUP_SIZE + middleOffset, testimonialCards.length - 1);
        const card = testimonialCards[targetIndex];
        if (card) card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    };

    const getActiveTestimonialGroup = () => testimonialsDots.findIndex((dot) => dot.classList.contains('is-active'));

    testimonialsDots.forEach((dot, index) => {
        dot.addEventListener('click', () => scrollToTestimonialGroup(index));
    });

    if (testimonialsPrev) {
        testimonialsPrev.addEventListener('click', () => {
            const prevGroup = getActiveTestimonialGroup() - 1;
            scrollToTestimonialGroup(prevGroup < 0 ? testimonialsDots.length - 1 : prevGroup);
        });
    }

    if (testimonialsNext) {
        testimonialsNext.addEventListener('click', () => {
            const nextGroup = getActiveTestimonialGroup() + 1;
            scrollToTestimonialGroup(nextGroup >= testimonialsDots.length ? 0 : nextGroup);
        });
    }

    if ('IntersectionObserver' in window) {
        const testimonialsObserver = new IntersectionObserver((entries) => {
            const mostVisible = entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

            if (mostVisible) {
                const cardIndex = testimonialCards.indexOf(mostVisible.target);
                setActiveTestimonialDot(Math.floor(cardIndex / TESTIMONIALS_GROUP_SIZE));
            }
        }, {
            root: testimonialsTrack,
            threshold: 0.6,
        });

        testimonialCards.forEach((card) => testimonialsObserver.observe(card));
    }
}

/* "Ler mais": o cartão do depoimento tem altura fixa (ver .testimonial-text-box
   em testimonials.css) — o botão só aparece quando o texto real excede
   esse espaço, o que muda conforme a largura do cartão em cada breakpoint
   (por isso é medido via scrollHeight, não fixado no HTML). Ao clicar, a
   caixa vira scrollável na mesma altura em vez de crescer, para não
   desalinhar os cartões vizinhos no carrossel. */

const testimonialReadMoreButtons = Array.from(document.querySelectorAll('.testimonial-read-more'));

const updateTestimonialReadMoreButtons = () => {
    testimonialReadMoreButtons.forEach((button) => {
        const box = button.previousElementSibling;
        if (!box || box.classList.contains('is-expanded')) return;

        const hasOverflow = box.scrollHeight > box.clientHeight + 1;
        button.classList.toggle('is-visible', hasOverflow);
    });
};

testimonialReadMoreButtons.forEach((button) => {
    const box = button.previousElementSibling;
    if (!box) return;

    button.addEventListener('click', () => {
        const isExpanded = box.classList.toggle('is-expanded');
        button.textContent = isExpanded ? 'Ler menos' : 'Ler mais…';
        button.setAttribute('aria-expanded', String(isExpanded));
        if (!isExpanded) updateTestimonialReadMoreButtons();
    });
});

updateTestimonialReadMoreButtons();
window.addEventListener('load', updateTestimonialReadMoreButtons);
window.addEventListener('resize', updateTestimonialReadMoreButtons);

const repositionActiveIndicator = () => {
    const activeLink = navigationLinks.find((link) => link.classList.contains('is-active'));
    if (activeLink) moveIndicatorTo(activeLink);
};

repositionActiveIndicator();
window.addEventListener('load', repositionActiveIndicator);
window.addEventListener('resize', repositionActiveIndicator);
