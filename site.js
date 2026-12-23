document.addEventListener('DOMContentLoaded',()=>{\n  // Time-aware welcome toast: homepage only, using Ghana local time.
  const pagePath = window.location.pathname.replace(/\/+$/, '') || '/';
  if (pagePath === '/' || pagePath === '/index.html') {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Accra',
        hour: '2-digit',
        hourCycle: 'h23'
      }).formatToParts(new Date());
      const hour = Number(parts.find(part => part.type === 'hour')?.value ?? 0);
      const greetingText = hour >= 5 && hour < 12 ? 'Good morning'
        : hour >= 12 && hour < 17 ? 'Good afternoon'
        : hour >= 17 && hour < 21 ? 'Good evening'
        : 'Welcome';
      const toast = document.createElement('aside');
      toast.className = 'welcome-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      const copy = document.createElement('span');
      copy.className = 'welcome-toast-copy';
      const heading = document.createElement('strong');
      heading.textContent = greetingText + '!';
      const message = document.createElement('small');
      message.textContent = 'Welcome to the Youth Parliament Ghana Ministry website.';
      const close = document.createElement('button');
      close.className = 'welcome-toast-close';
      close.type = 'button';
      close.setAttribute('aria-label', 'Dismiss welcome message');
      close.textContent = '×';
      copy.append(heading, message);
      toast.append(copy, close);
      document.body.appendChild(toast);
      let dismissed = false;
      const dismiss = () => {
        if (dismissed) return;
        dismissed = true;
        toast.classList.add('welcome-toast-hide');
        window.setTimeout(() => toast.remove(), 350);
      };
      close.addEventListener('click', dismiss);
      window.requestAnimationFrame(() => toast.classList.add('welcome-toast-visible'));
      window.setTimeout(dismiss, 8000);
    } catch (error) {
      // The welcome message must never prevent the rest of the site from loading.
    }
  }

  const b=document.querySelector('.menu'),n=document.querySelector('.top nav');
  // The menu button uses a self-contained inline toggle in the page markup.
  // Keep these references for the close-after-navigation and Escape-key handlers below.

  // Add a visible install action to the existing site header.
  const header=document.querySelector('.top');
  if(header && !document.querySelector('.install-app')){
    const install=document.createElement('button');
    install.className='install-app';
    install.type='button';
    install.textContent='Install App';
    install.setAttribute('aria-label','Install the YPG Ministry app');
    const menu=header.querySelector('.menu');
    header.insertBefore(install, menu || header.querySelector('nav'));
    let installPrompt=null;
    window.addEventListener('beforeinstallprompt',(event)=>{
      event.preventDefault();
      installPrompt=event;
      install.hidden=false;
    });
    install.addEventListener('click',async()=>{
      if(installPrompt){
        installPrompt.prompt();
        await installPrompt.userChoice;
        installPrompt=null;
      } else if(window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone){
        install.textContent='App Installed';
        install.disabled=true;
      } else {
        alert('To install this app, open your browser menu and choose “Install app” or “Add to Home screen”.');
      }
    });
  }

  // Delegated image preview: works for all current and dynamically added images.
  const imageViewer = document.createElement('div');
  imageViewer.className = 'image-viewer';
  imageViewer.hidden = true;
  imageViewer.setAttribute('role', 'dialog');
  imageViewer.setAttribute('aria-modal', 'true');
  imageViewer.setAttribute('aria-label', 'Image preview');
  imageViewer.innerHTML = '<button class="image-viewer-close" type="button" aria-label="Close image preview">×</button><img class="image-viewer-full" alt=""><p class="image-viewer-caption"></p>';
  imageViewer.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:64px 18px 24px;background:rgba(3,10,23,.94);';
  const previewImage = imageViewer.querySelector('.image-viewer-full');
  const previewCaption = imageViewer.querySelector('.image-viewer-caption');
  const closeImageViewer = () => {
    imageViewer.hidden = true;
    imageViewer.style.display = 'none';
    previewImage.removeAttribute('src');
    document.body.classList.remove('image-viewer-open');
  };
  imageViewer.querySelector('.image-viewer-close').style.cssText = 'position:absolute;top:16px;right:18px;width:44px;height:44px;border:1px solid #ffffff80;border-radius:50%;background:#222;color:#fff;font-size:30px;cursor:pointer;';
  previewImage.style.cssText = 'display:block;max-width:94vw;max-height:calc(100vh - 125px);width:auto;height:auto;object-fit:contain;border-radius:8px;';
  previewCaption.style.cssText = 'margin:0;color:#fff;text-align:center;font-size:13px;max-width:90%;';
  document.body.appendChild(imageViewer);
  const showImagePreview = (img, event) => {
    if (!img || img === previewImage || img.closest('.image-viewer')) return;
    if (event) { event.preventDefault(); event.stopPropagation(); }
    previewImage.src = img.currentSrc || img.src;
    previewImage.alt = img.alt || 'Image preview';
    previewCaption.textContent = img.alt || '';
    imageViewer.hidden = false;
    imageViewer.style.display = 'flex';
    document.body.classList.add('image-viewer-open');
  };
  document.addEventListener('click', event => {
    const img = event.target && event.target.closest ? event.target.closest('img') : null;
    if (img) showImagePreview(img, event);
    else if (event.target === imageViewer) closeImageViewer();
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !imageViewer.hidden) closeImageViewer();
    if ((event.key === 'Enter' || event.key === ' ') && event.target && event.target.tagName === 'IMG' && !event.target.closest('.image-viewer')) {
      showImagePreview(event.target, event);
    }
  });
  imageViewer.querySelector('.image-viewer-close').addEventListener('click', closeImageViewer);
  document.querySelectorAll('img:not(.image-viewer-full)').forEach(img => {
    img.classList.add('image-viewable');
    img.style.cursor = 'zoom-in';
    if (!img.hasAttribute('tabindex')) img.setAttribute('tabindex', '0');
  });

  if('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost')){
    window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch((error)=>console.warn('Service worker registration failed:',error)));
  }

  // Make mobile navigation easier to use and close it after choosing a destination.
  if (n && b) {
    n.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      n.classList.remove('open');
      b.setAttribute('aria-expanded', 'false');
      b.textContent = '☰';
    }));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && n.classList.contains('open')) {
        n.classList.remove('open');
        b.setAttribute('aria-expanded', 'false');
        b.textContent = '☰';
        b.focus();
      }
    });
  }

  // Add a compact back-to-top control on long pages.
  if (!document.querySelector('.back-to-top')) {
    const topButton = document.createElement('button');
    topButton.className = 'back-to-top';
    topButton.type = 'button';
    topButton.textContent = '↑';
    topButton.setAttribute('aria-label', 'Back to top');
    topButton.title = 'Back to top';
    document.body.appendChild(topButton);
    const updateTopButton = () => topButton.classList.toggle('back-to-top-visible', window.scrollY > 500);
    window.addEventListener('scroll', updateTopButton, { passive: true });
    updateTopButton();
    topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  }

  // Search leadership profiles, with a fallback for browsers that do not support the hidden property consistently.
  const leadershipSearch = document.getElementById('leadership-search');
  const leadershipResults = document.getElementById('leadership-directory-results');
  const leadershipStatus = document.getElementById('leadership-search-status');
  if (leadershipSearch && leadershipResults && leadershipStatus) {
    const profiles = Array.from(leadershipResults.querySelectorAll('.person'));
    const normalize = value => (value || '').toLocaleLowerCase().replace(/\\s+/g, ' ').trim();
    const applyLeadershipFilter = () => {
      const query = normalize(leadershipSearch.value);
      let visible = 0;
      profiles.forEach(profile => {
        const matches = !query || normalize(profile.innerText || profile.textContent).includes(query);
        profile.hidden = !matches;
        profile.style.display = matches ? '' : 'none';
        if (matches) visible++;
      });
      leadershipStatus.textContent = !query
        ? 'Showing all leadership profiles.'
        : visible === 0
          ? 'No leadership profiles match “' + leadershipSearch.value.trim() + '”. Try another name or directorate.'
          : visible === 1 ? '1 leadership profile found.' : visible + ' leadership profiles found.';
    };
    leadershipSearch.addEventListener('input', applyLeadershipFilter);
    leadershipSearch.addEventListener('search', applyLeadershipFilter);
    applyLeadershipFilter();
  }



  const contactForm = document.getElementById('contact-email-form');
  if (contactForm) contactForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const topic = document.getElementById('contact-topic').value;
    const message = document.getElementById('contact-message').value.trim();
    document.getElementById('contact-form-status').textContent = 'Opening your email app. Review the message and send it from there.';
    const body = 'Name: ' + name + (email ? '\\nEmail: ' + email : '') + '\\n\\n' + message;
    window.location.href = 'mailto:?subject=' + encodeURIComponent('[Ministry Enquiry] ' + topic) + '&body=' + encodeURIComponent(body);
  });
});

/* Global site search: indexes the published public pages in the browser. */
document.addEventListener('DOMContentLoaded',()=>{
  const pages=[
    ['Home','index.html'],['About the Ministry','about.html'],['Leadership','leadership.html'],
    ['Departments','departments.html'],['Programmes','programmes.html'],['Newsroom','newsroom.html'],
    ['Launch and Swearing-In','launch.html'],['Publications','publications.html'],
    ['Gallery','/gallery'],['Digital Citizenship Programme','digital-citizenship.html'],['Contact','/contact']
  ];
  const normalize=s=>(s||'').toLocaleLowerCase().replace(/\s+/g,' ').trim();
  let indexPromise;
  const buildIndex=()=>indexPromise||(indexPromise=Promise.all(pages.map(async([label,url])=>{
    try{
      const response=await fetch(url,{credentials:'same-origin'});
      if(!response.ok) return null;
      const html=await response.text();
      const doc=new DOMParser().parseFromString(html,'text/html');
      const main=doc.querySelector('main')||doc.body;
      main.querySelectorAll('script,style,nav,footer,button,form').forEach(el=>el.remove());
      const title=doc.querySelector('title')?.textContent.trim()||label;
      const text=(main.innerText||main.textContent||'').replace(/\s+/g,' ').trim();
      return {label,url,title,text,haystack:normalize(title+' '+label+' '+text)};
    }catch(_){return null;}
  })).then(items=>items.filter(Boolean)));
  const render=(query,results,status)=>{
    const q=normalize(query);
    if(!q){status.textContent='Enter a search term to explore the website.';results.replaceChildren();return;}
    status.textContent='Searching published ministry pages…';
    buildIndex().then(index=>{
      const terms=q.split(' ').filter(Boolean);
      const matches=index.map(page=>{const hits=terms.filter(term=>page.haystack.includes(term)).length;const title=normalize(page.title+' '+page.label);const titleHits=terms.filter(term=>title.includes(term)).length;return {...page,score:hits, titleScore:titleHits, allTerms:hits===terms.length};})
        .filter(page=>page.score>0).sort((a,b)=>Number(b.allTerms)-Number(a.allTerms)||b.titleScore-a.titleScore||b.score-a.score);
      results.replaceChildren();
      matches.forEach(page=>{
        const card=document.createElement('a');card.className='site-search-result';card.href=page.url.startsWith('/')?page.url:'/'+page.url;
        const label=document.createElement('small');label.textContent=page.label;
        const title=document.createElement('strong');title.textContent=page.title;
        const excerpt=document.createElement('p');const first=terms.map(t=>page.text.toLocaleLowerCase().indexOf(t)).filter(i=>i>=0).sort((a,b)=>a-b)[0]||0;
        excerpt.textContent=(first>90?'…':'')+page.text.slice(Math.max(0,first-70),Math.min(page.text.length,first+220))+(first+220<page.text.length?'…':'');
        card.append(label,title,excerpt);results.append(card);
      });
      status.textContent=matches.length?matches.length+' relevant page'+(matches.length===1?'':'s')+' found.':'No results found. Try a different name or keyword.';
    }).catch(()=>{status.textContent='Search is temporarily unavailable. Please try again.';});
  };
  const form=document.getElementById('site-search-form');
  if(form){
    const input=document.getElementById('site-search-input'),results=document.getElementById('site-search-results'),status=document.getElementById('site-search-status');
    const params=new URLSearchParams(location.search);if(params.has('q')){input.value=params.get('q');render(input.value,results,status);}
    form.addEventListener('submit',event=>{event.preventDefault();render(input.value,results,status);const url=new URL(location.href);url.searchParams.set('q',input.value.trim());history.replaceState({},'',url);});
    input.addEventListener('input',()=>{if(!input.value.trim()){results.replaceChildren();status.textContent='Enter a search term to explore the website.';}});
  }
  const nav=document.querySelector('.top nav'),header=document.querySelector('.top');
  if(nav&&!nav.querySelector('a[href="/gallery"]')){
    const link=document.createElement('a');link.href='/gallery';link.textContent='Gallery';
    const contact=nav.querySelector('a[href="/contact"]');nav.insertBefore(link,contact||null);
  }
  if(header&&!header.querySelector('.site-search-trigger')){
    const button=document.createElement('button');button.type='button';button.className='site-search-trigger';button.setAttribute('aria-label','Search the ministry website');button.innerHTML='<span aria-hidden="true">⌕</span> Search';
    button.addEventListener('click',()=>{location.href='/search';});
    const menu=header.querySelector('.menu');header.insertBefore(button,menu||nav||null);
  }
});


/* The ministry website now uses dark appearance as its permanent default. */
document.documentElement.dataset.theme='dark';
try{localStorage.setItem('ypg-theme','dark');}catch(_){}
const themeColor=document.querySelector('meta[name="theme-color"]');
if(themeColor)themeColor.setAttribute('content','#101820');


/* Ministry browser push-notification opt-in */
document.addEventListener('DOMContentLoaded', () => {
  if (location.pathname.startsWith('/notifications-admin')) return;
  const secure = location.protocol === 'https:';
  const supported = secure && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const panel = document.createElement('aside');
  panel.className = 'ministry-push-panel';
  panel.setAttribute('aria-label', 'Ministry notifications');
  panel.innerHTML = '<button class="ministry-push-close" type="button" aria-label="Dismiss">×</button><div class="ministry-push-copy"><strong>Stay informed</strong><span>Receive official announcements from the Youth Parliament Ghana Ministry of Communications, Digital Technology &amp; Innovations.</span></div><div class="ministry-push-actions"><button class="ministry-push-enable" type="button">Enable notifications</button><button class="ministry-push-disable" type="button" hidden>Turn off</button></div><p class="ministry-push-status" role="status" aria-live="polite"></p>';
  document.body.appendChild(panel);
  const enable = panel.querySelector('.ministry-push-enable');
  const disable = panel.querySelector('.ministry-push-disable');
  const status = panel.querySelector('.ministry-push-status');
  panel.querySelector('.ministry-push-close').addEventListener('click', () => panel.classList.remove('is-visible'));
  const b64ToBytes = value => {
    const padding = '='.repeat((4 - value.length % 4) % 4);
    return Uint8Array.from(atob((value + padding).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  };
  const refresh = async () => {
    if (!supported) {
      enable.disabled = true;
      status.textContent = !secure ? 'Open the secure Ministry website (https) to enable notifications.' : 'This browser does not support web push. Try an updated Chrome browser.';
      return;
    }
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      enable.hidden = !!subscription;
      disable.hidden = !subscription;
      if (subscription) {
        status.textContent = 'Notifications are enabled on this device.';
        panel.classList.add('is-subscribed');
      } else if (Notification.permission === 'denied') {
        enable.disabled = true;
        status.textContent = 'Notifications are blocked. Change this site’s permission in your browser settings.';
      } else {
        status.textContent = 'Tap Enable notifications, then choose Allow in your browser.';
      }
    } catch (_) { status.textContent = 'The notification service is loading. Please refresh and try again.'; }
  };
  enable.addEventListener('click', async () => {
    if (!supported) return;
    enable.disabled = true;
    status.textContent = 'Requesting permission…';
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        status.textContent = permission === 'denied' ? 'Permission was denied. Change it in your browser’s site settings.' : 'Notifications were not enabled.';
        return;
      }
      const configResponse = await fetch('/api/push/config', { cache: 'no-store' });
      if (!configResponse.ok) throw new Error('The Ministry notification service is not configured. Please try later.');
      const config = await configResponse.json();
      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(config.publicKey) });
      const saveResponse = await fetch('/api/push/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subscription: subscription.toJSON() }) });
      if (!saveResponse.ok) throw new Error('This device could not be registered. Please try again.');
      status.textContent = 'You are subscribed to Ministry updates on this device.';
      await refresh();
    } catch (error) { status.textContent = error.message || 'Could not enable notifications. Please try again.'; }
    finally { enable.disabled = false; }
  });
  disable.addEventListener('click', async () => {
    disable.disabled = true;
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        const response = await fetch('/api/push/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: subscription.endpoint }) });
        if (!response.ok) throw new Error('Could not update the subscription on the server.');
        await subscription.unsubscribe();
      }
      status.textContent = 'Notifications are turned off on this device.';
      await refresh();
    } catch (error) { status.textContent = error.message || 'Could not turn off notifications.'; }
    finally { disable.disabled = false; }
  });
  refresh();
  window.setTimeout(() => panel.classList.add('is-visible'), 1800);
});


/* Accessible scroll reveals and gentle page entrance motion */
(() => {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('motion-ready');
  if (reduceMotion) return;
  const candidates = document.querySelectorAll(
    'main section, .section, .card, .news-card, .publication-card, .about-priority-grid article, .about-purpose-cards article, .programme-card, .department-card, .leadership-card, .gallery-item'
  );
  candidates.forEach((el) => {
    if (!el.classList.contains('reveal-on-scroll')) el.classList.add('reveal-on-scroll');
  });
  if (!('IntersectionObserver' in window)) {
    candidates.forEach((el) => el.classList.add('is-revealed'));
    return;
  }
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  candidates.forEach((el) => observer.observe(el));
})();


/* Refined site-wide editorial motion: staggered reveals and a responsive header. */
(() => {
  const init = () => {
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const header = document.querySelector('.top');
    const updateHeader = () => {
      if (header) header.classList.toggle('ministry-scrolled', window.scrollY > 24);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    if (reduceMotion) return;
    const cards = document.querySelectorAll(
      'main section .card, main section .news-card, main section .publication-card, ' +
      '.about-priority-grid article, .about-purpose-cards article, .programme-card, ' +
      '.department-card, .leadership-card, .gallery-item'
    );
    cards.forEach((el, index) => {
      el.style.setProperty('--ministry-delay', ((index % 4) * 80) + 'ms');
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();



/* Exact JulietWrites-style reveal observer and shrinking header, mapped to Ministry pages. */
(() => {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.top');
  const updateHeader = () => { if (header) header.classList.toggle('jw-scrolled', window.scrollY > 24); };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
  if (reduce) return;
  const targets = document.querySelectorAll(
    'main section, .section, .page-hero, .programme-banner, .card, .news-card, ' +
    '.publication-card, .about-priority-grid article, .about-purpose-cards article, ' +
    '.programme-card, .department-card, .leadership-card, .gallery-item, ' +
    '.featured-card, .stat, .tech-card, .resource-links'
  );
  targets.forEach((el, index) => {
    if (el.classList.contains('jw-reveal')) return;
    el.classList.add('jw-reveal');
    if (el.matches('.card,.news-card,.publication-card,.programme-card,.department-card,.leadership-card,.gallery-item')) {
      el.style.setProperty('--jw-delay', ((index % 4) * 85) + 'ms');
    }
  });
  if (!('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('jw-visible'));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('jw-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: '0px 0px -45px 0px' });
  targets.forEach(el => observer.observe(el));
})();


/* Scroll-triggered motion for page headings, editorial cards and imagery. */
(() => {
  const start = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const headings = document.querySelectorAll('main h2, .page-hero h1');
    headings.forEach(el => {
      if (reduced) el.classList.add('moc-heading-in');
    });
    const selectors = [
      '.section-head', '.home-update-heading', '.home-update-card',
      '.quick-access-card', '.person', '.dept', '.values article',
      '.resource-links a', '.resource-list article', '.contact-card',
      '.notice', '.empty-state', '.gallery-item', '.focus-grid article',
      '.leadership-card', '.publication-card', '.programme-card'
    ].join(',');
    const items = [...document.querySelectorAll(selectors)];
    if (reduced || !('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('moc-in'));
      headings.forEach(el => el.classList.add('moc-heading-in'));
      return;
    }
    items.forEach((el,i) => {
      el.classList.add('moc-motion');
      el.style.setProperty('--moc-delay', ((i % 4) * 75) + 'ms');
    });
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('moc-in');
        observer.unobserve(entry.target);
      });
    }, {threshold:.12,rootMargin:'0px 0px -35px 0px'});
    items.forEach(el => observer.observe(el));
    const headingObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('moc-heading-in');
        headingObserver.unobserve(entry.target);
      });
    }, {threshold:.5});
    headings.forEach(el => headingObserver.observe(el));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();





/* Christmas decorations — guaranteed DOM injection on every public page until Jan 2, Ghana time. */
(() => {
  const expiresAt = new Date('2027-01-02T00:00:00+00:00').getTime();
  if (Date.now() >= expiresAt) return;
  const activate = () => {
    if (!document.body || document.body.dataset.christmasDecorated === 'yes') return;
    document.body.dataset.christmasDecorated = 'yes';
    document.body.classList.add('christmas-mode');
    const add = (cls, html, label) => {
      const el = document.createElement('div');
      el.className = cls;
      el.innerHTML = html;
      el.setAttribute('aria-hidden','true');
      if (label) el.setAttribute('role','presentation');
      document.body.appendChild(el);
    };
    add('christmas-lights', Array.from({length:22},(_,i)=>'<span style="animation-delay:'+((i%7)*-.19)+'s"></span>').join(''));
    add('christmas-sleigh','🦌 🦌 🛷 🎅');
    add('christmas-bells','<span>🔔</span><span>🎀</span><span>🔔</span>');
    add('christmas-corner left','🎄');
    add('christmas-corner right','🎄');
    add('christmas-gifts','🎁 ✨ 🎁');
    const layer=document.createElement('div');
    layer.className='christmas-snow-layer';
    layer.setAttribute('aria-hidden','true');
    const symbols=['❄','✦','❅','✧'];
    for(let i=0;i<30;i++){
      const flake=document.createElement('span');
      flake.className='christmas-snowflake';
      flake.textContent=symbols[i%symbols.length];
      flake.style.left=((i*37)%100)+'%';
      flake.style.animationDuration=(10+(i%9)*2)+'s';
      flake.style.animationDelay=(-((i*3)%18))+'s';
      flake.style.setProperty('--drift',(((i%5)-2)*35)+'px');
      flake.style.fontSize=(12+(i%4)*4)+'px';
      layer.appendChild(flake);
    }
    document.body.appendChild(layer);
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',activate,{once:true});
  else activate();
})();
