document.addEventListener('DOMContentLoaded', () => {
  const HERO_FILES = ['1797331125421.png', '1797331128219.png', '1797331131074.png', '1797331139712.png'];

  // 1. Preload & Decode Hero Banners + Clean Fallback Handler
  HERO_FILES.forEach((src) => {
    const img = new Image();
    img.decoding = 'sync';
    img.src = src;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  });

  document.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      img.hidden = true;
      const fallback = img.nextElementSibling;
      if (fallback) fallback.hidden = false;
    });
  });

  // 2. Seamless 3-Banner Peeking Carousel (All 3 Visible Cards Move Together)
  const carouselWrap = document.getElementById('hero-carousel');
  const viewport = document.getElementById('hero-viewport');
  const track = document.getElementById('hero-track');
  const btnPrev = document.getElementById('hero-btn-prev');
  const btnNext = document.getElementById('hero-btn-next');
  const dots = Array.from(document.querySelectorAll('.hero-dot'));
  const slides = track ? Array.from(track.querySelectorAll('.hero-slide')) : [];

  const REAL_COUNT = 4;
  let domIndex = 1; // 0 = clone of Slide 4, 1..4 = real slides, 5 = clone of Slide 1
  let isPaused = false;
  let isDragging = false;
  let dragStartX = null;
  let dragDelta = 0;
  let suppressClick = false;

  const getRealIndex = (idx) => {
    if (idx <= 0) return REAL_COUNT - 1;
    if (idx >= REAL_COUNT + 1) return 0;
    return idx - 1;
  };

  const renderHero = (offsetPx = 0, smooth = true) => {
    if (!viewport || !track || !slides.length) return;
    const centerSlide = slides[domIndex];
    if (!centerSlide) return;

    track.classList.toggle('hero-track-smooth', smooth);
    const baseOffset = (viewport.clientWidth - centerSlide.offsetWidth) / 2 - centerSlide.offsetLeft;
    track.style.transform = `translate3d(${baseOffset + offsetPx}px, 0, 0)`;

    slides.forEach((slide, idx) => slide.classList.toggle('is-center', idx === domIndex));

    const realIdx = getRealIndex(domIndex);
    dots.forEach((dot, idx) => {
      const active = idx === realIdx;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  };

  const wrapCloneSilently = () => {
    if (domIndex === 0) {
      domIndex = REAL_COUNT;
      renderHero(0, false);
      void track?.offsetWidth;
    } else if (domIndex === REAL_COUNT + 1) {
      domIndex = 1;
      renderHero(0, false);
      void track?.offsetWidth;
    }
  };

  const stepCarousel = (delta) => {
    wrapCloneSilently();
    domIndex = Math.max(0, Math.min(REAL_COUNT + 1, domIndex + delta));
    renderHero(0, true);
  };

  if (track) {
    track.addEventListener('transitionend', (e) => {
      if (e.target === track && e.propertyName === 'transform') wrapCloneSilently();
    });
  }

  if (btnPrev) btnPrev.addEventListener('click', () => stepCarousel(-1));
  if (btnNext) btnNext.addEventListener('click', () => stepCarousel(1));

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      wrapCloneSilently();
      domIndex = Number(dot.getAttribute('data-slide') || 0) + 1;
      renderHero(0, true);
    });
  });

  if (viewport && track) {
    viewport.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target instanceof Element && e.target.closest('button')) return;
      wrapCloneSilently();
      dragStartX = e.clientX;
      dragDelta = 0;
      suppressClick = false;
      isDragging = true;
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging || dragStartX === null) return;
      dragDelta = e.clientX - dragStartX;
      if (Math.abs(dragDelta) > 8) suppressClick = true;
      renderHero(dragDelta, false);
    });

    const finishDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      const centerWidth = slides[domIndex]?.offsetWidth || 800;
      const threshold = Math.min(80, centerWidth * 0.12);
      if (dragDelta <= -threshold) stepCarousel(1);
      else if (dragDelta >= threshold) stepCarousel(-1);
      else renderHero(0, true);
      dragStartX = null;
      dragDelta = 0;
    };

    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
  }

  if (carouselWrap) {
    carouselWrap.addEventListener('mouseenter', () => { isPaused = true; });
    carouselWrap.addEventListener('mouseleave', () => { isPaused = false; });
  }

  renderHero(0, false);
  window.addEventListener('resize', () => renderHero(0, false));
  window.addEventListener('load', () => renderHero(0, false));

  window.setInterval(() => {
    if (!isPaused && !isDragging) stepCarousel(1);
  }, 5200);

  // 3. Interactive Course Filter & Share
  const COURSE_CATALOG = {
    neet: {
      enquiryCourse: 'NEET-UG',
      title: 'NEET-UG (Medical) Classroom Program',
      chips: ['250+ Physics & 250+ Chemistry', '350+ Botany & 350+ Zoology', 'NCERT Line-by-Line + PYQs (2013–2025)'],
    },
    jee: {
      enquiryCourse: 'IIT-JEE',
      title: 'IIT-JEE (Main & Advanced) Classroom Program',
      chips: ['300+ Maths & 250+ Physics', '250+ Organic, Inorganic & Physical Chem', 'Daily Practice Problems + NTA Mock Tests'],
    },
    nda: {
      enquiryCourse: 'NDA / Defence',
      title: 'NDA & Sainik School Officer Foundation',
      chips: ['UPSC NDA Maths & GAT Mastery', 'Geography & GS by Senior HODs', 'Weekly OMR Mock Tests & Doubt Clinics'],
    },
    boards: {
      enquiryCourse: 'School Tuition',
      title: 'Class 3rd–12th Foundation & Board Excellence',
      chips: ['CBSE, ICSE & UBSE Full Syllabus', 'Concept Clarity + Board Writing Practice', 'Weekly Tests & Parent Progress Reports'],
    },
    govt: {
      enquiryCourse: 'Govt Exams',
      title: 'UPSC, PCS, SSC & RRB JE Competitive Batch',
      chips: ['GS, CSAT & Technical Engineering', 'Quantitative Aptitude & Reasoning', 'Full-Length Exam-Pattern Test Series'],
    },
  };

  const centerSelect = document.getElementById('course-center');
  const examSelect = document.getElementById('course-exam');
  const classSelect = document.getElementById('course-class');
  const courseTitle = document.getElementById('course-badge-title');
  const courseCampus = document.getElementById('course-campus-text');
  const courseChips = document.getElementById('course-chips');
  const courseEnquireBtn = document.getElementById('course-enquire-btn');
  const shareBtn = document.getElementById('course-share-btn');

  const syncCourseCard = () => {
    const examKey = examSelect ? examSelect.value : 'neet';
    const data = COURSE_CATALOG[examKey] || COURSE_CATALOG.neet;
    const center = centerSelect ? centerSelect.value : 'Bhaniyawala Chowk';
    const studentClass = classSelect ? classSelect.value : 'Class 11th';

    if (courseTitle) courseTitle.textContent = `${data.title} (${studentClass})`;
    if (courseCampus) courseCampus.textContent = `Campus: ${center}`;
    if (courseEnquireBtn) courseEnquireBtn.setAttribute('data-course', data.enquiryCourse);
    if (courseChips) {
      courseChips.innerHTML = '';
      data.chips.forEach((chip) => {
        const li = document.createElement('li');
        li.textContent = chip;
        courseChips.appendChild(li);
      });
    }
  };

  [centerSelect, examSelect, classSelect].forEach((sel) => {
    if (sel) sel.addEventListener('change', syncCourseCard);
  });

  if (shareBtn) {
    shareBtn.addEventListener('click', () => {
      const text = `${courseTitle?.textContent || 'Pratap TNI Course'} at Pratap TNI Institute, ${centerSelect?.value || 'Bhaniyawala Chowk'}`;
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).catch(() => {});
      const shareIcon = shareBtn.querySelector('.icon-share');
      const checkIcon = shareBtn.querySelector('.icon-check');
      if (shareIcon && checkIcon) {
        shareIcon.hidden = true;
        checkIcon.hidden = false;
        window.setTimeout(() => {
          shareIcon.hidden = false;
          checkIcon.hidden = true;
        }, 2000);
      }
    });
  }

  // 4. Minimalist 3-Step Enquiry Card & CTA Routing
  const enquirySection = document.getElementById('enquiry');
  const stepLabel = document.getElementById('enquiry-step-label');
  const stepDots = Array.from(document.querySelectorAll('#enquiry-dots .enquiry-dot'));
  const step1El = document.getElementById('enquiry-step-1');
  const step2El = document.getElementById('enquiry-step-2');
  const step3El = document.getElementById('enquiry-step-3');
  const successEl = document.getElementById('enquiry-success');
  const nameInput = document.getElementById('enquiry-name');
  const nameError = document.getElementById('enquiry-name-error');
  const step1Next = document.getElementById('enquiry-step1-next');
  const step2Heading = document.getElementById('enquiry-step2-heading');
  const classError = document.getElementById('enquiry-class-error');
  const step2Back = document.getElementById('enquiry-step2-back');
  const step2Next = document.getElementById('enquiry-step2-next');
  const courseError = document.getElementById('enquiry-course-error');
  const step3Back = document.getElementById('enquiry-step3-back');
  const enquiryForm = document.getElementById('enquiry-form-el');
  const previewText = document.getElementById('enquiry-preview-text');
  const waLink = document.getElementById('enquiry-whatsapp-link');
  const copyMsgBtn = document.getElementById('enquiry-copy-btn');
  const resetBtn = document.getElementById('enquiry-reset-btn');

  let selectedClass = '';
  let selectedCourse = 'School Tuition';
  let advanceTimer = null;

  const setCourseSelection = (course) => {
    selectedCourse = course;
    document.querySelectorAll('.course-pill').forEach((pill) => {
      pill.classList.toggle('is-selected', pill.getAttribute('data-value') === course);
    });
  };

  const setStep = (step) => {
    if (stepLabel) stepLabel.textContent = `${step} / 3`;
    stepDots.forEach((dot, idx) => {
      const dotStep = idx + 1;
      dot.classList.toggle('is-current', dotStep === step);
      dot.classList.toggle('is-done', dotStep < step);
    });
    if (step1El) step1El.hidden = step !== 1;
    if (step2El) step2El.hidden = step !== 2;
    if (step3El) step3El.hidden = step !== 3;
    if (successEl) successEl.hidden = true;
  };

  const jumpToEnquiry = (course) => {
    if (advanceTimer) { window.clearTimeout(advanceTimer); advanceTimer = null; }
    if (course) setCourseSelection(course);
    setStep(1);
    if (nameError) nameError.hidden = true;
    if (enquirySection) enquirySection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => nameInput?.focus({ preventScroll: true }), 350);
  };

  // Hero slides: clicking side slide rotates carousel cleanly; clicking center slide opens enquiry
  slides.forEach((slide, idx) => {
    slide.addEventListener('click', (e) => {
      e.preventDefault();
      if (suppressClick) { suppressClick = false; return; }
      if (idx === domIndex) {
        jumpToEnquiry(slide.getAttribute('data-course') || 'School Tuition');
      } else if (idx < domIndex) {
        stepCarousel(-1);
      } else {
        stepCarousel(1);
      }
    });
  });

  document.querySelectorAll('.enquire-trigger').forEach((el) => {
    el.addEventListener('click', () => jumpToEnquiry(el.getAttribute('data-course') || 'School Tuition'));
  });

  if (courseEnquireBtn) {
    courseEnquireBtn.addEventListener('click', () => jumpToEnquiry(courseEnquireBtn.getAttribute('data-course') || 'NEET-UG'));
  }

  document.querySelectorAll('.goal-card').forEach((card) => {
    card.addEventListener('click', () => {
      const examKey = card.getAttribute('data-exam') || 'neet';
      const course = card.getAttribute('data-course') || 'NEET-UG';
      if (examSelect) { examSelect.value = examKey; syncCourseCard(); }
      setCourseSelection(course);
      document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  const advanceFromStep1 = () => {
    const val = (nameInput?.value || '').trim();
    if (!val) {
      if (nameError) { nameError.textContent = 'Please enter your name'; nameError.hidden = false; }
      return;
    }
    if (nameError) nameError.hidden = true;
    const first = val.split(/\s+/)[0] || 'there';
    if (step2Heading) step2Heading.textContent = `Which class are you in, ${first}?`;
    setStep(2);
  };

  if (step1Next) step1Next.addEventListener('click', advanceFromStep1);
  if (nameInput) {
    nameInput.addEventListener('input', () => { if (nameError) nameError.hidden = true; });
    nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); advanceFromStep1(); }
    });
  }

  document.querySelectorAll('.class-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      selectedClass = pill.getAttribute('data-value') || '';
      document.querySelectorAll('.class-pill').forEach((p) => p.classList.toggle('is-selected', p === pill));
      if (classError) classError.hidden = true;
      if (step2Next) step2Next.hidden = !selectedClass;
      if (advanceTimer) window.clearTimeout(advanceTimer);
      advanceTimer = window.setTimeout(() => { setStep(3); advanceTimer = null; }, 180);
    });
  });

  if (step2Back) step2Back.addEventListener('click', () => { if (classError) classError.hidden = true; setStep(1); });
  if (step2Next) step2Next.addEventListener('click', () => { if (selectedClass) setStep(3); });

  document.querySelectorAll('.course-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      setCourseSelection(pill.getAttribute('data-value') || 'School Tuition');
      if (courseError) courseError.hidden = true;
    });
  });

  if (step3Back) step3Back.addEventListener('click', () => { if (courseError) courseError.hidden = true; setStep(2); });

  if (enquiryForm) {
    enquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const trimmedName = (nameInput?.value || '').trim();
      if (!trimmedName) { setStep(1); return; }
      if (!selectedClass) { setStep(2); return; }
      if (!selectedCourse) {
        if (courseError) { courseError.textContent = 'Please select a target course'; courseError.hidden = false; }
        return;
      }

      const msg = `Hi Nitin Sir, I'm ${trimmedName} (${selectedClass}). I'm interested in ${selectedCourse} at Pratap TNI Institute.`;
      const url = `https://wa.me/918126239427?text=${encodeURIComponent(msg)}`;
      if (previewText) previewText.textContent = msg;
      if (waLink) waLink.href = url;
      if (step1El) step1El.hidden = true;
      if (step2El) step2El.hidden = true;
      if (step3El) step3El.hidden = true;
      if (successEl) successEl.hidden = false;

      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
    });
  }

  if (copyMsgBtn && previewText) {
    copyMsgBtn.addEventListener('click', () => {
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(previewText.textContent || '').catch(() => {});
      copyMsgBtn.textContent = 'Copied';
      window.setTimeout(() => { copyMsgBtn.textContent = 'Copy'; }, 2000);
    });
  }

  if (resetBtn) resetBtn.addEventListener('click', () => setStep(1));

  // 5. Results Filter Tabs
  const resultTabs = Array.from(document.querySelectorAll('.result-tab'));
  const featuredGrid = document.getElementById('featured-toppers-grid');
  const featuredCards = Array.from(document.querySelectorAll('.featured-topper'));
  const compactCards = Array.from(document.querySelectorAll('.compact-topper'));

  resultTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.getAttribute('data-filter') || 'all';
      resultTabs.forEach((t) => t.classList.toggle('is-active', t === tab));

      let visibleFeatured = 0;
      featuredCards.forEach((card) => {
        const show = filter === 'all' || card.getAttribute('data-category') === filter;
        card.hidden = !show;
        if (show) visibleFeatured += 1;
      });
      if (featuredGrid) {
        featuredGrid.hidden = visibleFeatured === 0;
        featuredGrid.classList.toggle('is-single', visibleFeatured === 1);
      }

      compactCards.forEach((card) => {
        card.hidden = !(filter === 'all' || card.getAttribute('data-category') === filter);
      });
    });
  });

  // 6. Quick Support FAQ Accordion
  const faqToggleBtn = document.getElementById('faq-toggle-btn');
  const faqPanel = document.getElementById('faq-panel');
  const faqChevron = document.getElementById('faq-toggle-chevron');

  if (faqToggleBtn && faqPanel) {
    faqToggleBtn.addEventListener('click', () => {
      const open = faqPanel.hidden;
      faqPanel.hidden = !open;
      faqToggleBtn.setAttribute('aria-expanded', String(open));
      if (faqChevron) faqChevron.classList.toggle('is-rotated', open);
    });
  }

  document.querySelectorAll('.faq-item').forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const answer = item.querySelector('.faq-answer');
    if (trigger && answer) {
      trigger.addEventListener('click', () => {
        const willOpen = !item.classList.contains('is-open');
        document.querySelectorAll('.faq-item').forEach((other) => {
          other.classList.remove('is-open');
          const otherAns = other.querySelector('.faq-answer');
          if (otherAns) otherAns.hidden = true;
        });
        if (willOpen) {
          item.classList.add('is-open');
          answer.hidden = false;
        }
      });
    }
  });

  // 7. Scroll Reveal
  const revealNodes = Array.from(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.setAttribute('data-reveal', 'visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    revealNodes.forEach((node) => observer.observe(node));
  } else {
    revealNodes.forEach((node) => node.setAttribute('data-reveal', 'visible'));
  }
});