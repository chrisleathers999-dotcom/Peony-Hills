'use strict';

const menu = document.querySelector('#menu');
const toggle = document.querySelector('.toggle');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
}
toggle.addEventListener('click', () => {
  const open = !menu.classList.contains('open');
  setMenu(open);
  if (open) menu.querySelector('a').focus({preventScroll: true});
});
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', e => {
  if (!menu.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
});

const hero = document.querySelector('.hero');
const title = hero.querySelector('h1');
const intro = hero.querySelector('.summary');
const explore = hero.querySelector('.explore');
const slides = [
  [title.textContent, intro.textContent, explore.textContent, '#experiences'],
  ['Village Pond', 'Spend a quiet afternoon fishing by the pond. We’ll have the gear ready for you.', 'Explore fishing', '#fishing'],
  ['Gather here', 'Celebrate a wedding or bring your team together in the Waimate countryside.', 'Weddings & events', '#events'],
  ['Stay a while', 'Bring your campervan and ask about parking near the barn, or settle in at our Airbnb.', 'Explore stays', '#stay']
];
const dots = [...hero.querySelectorAll('.dots button')];
const pictures = hero.querySelectorAll('.art img');
let current = 0;
function showSlide(index) {
  current = (index + slides.length) % slides.length;
  hero.classList.toggle('alt', current !== 0);
  dots.forEach((dot, i) => {
    pictures[i].classList.toggle('active', i === current);
    dot.setAttribute('aria-pressed', String(i === current));
  });
  [title.textContent, intro.textContent, explore.textContent, explore.href] = slides[current];
}
dots.forEach((dot, index) => dot.addEventListener('click', () => showSlide(index)));
hero.querySelector('.prev').addEventListener('click', () => showSlide(current - 1));
hero.querySelector('.next').addEventListener('click', () => showSlide(current + 1));
hero.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') showSlide(current - 1);
  if (e.key === 'ArrowRight') showSlide(current + 1);
});
let touch;
hero.addEventListener('touchstart', e => { touch = e.touches[0]; }, {passive:true});
hero.addEventListener('touchend', e => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch.clientX;
  const dy = e.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx) > Math.max(60, Math.abs(dy) * 1.5)) showSlide(current + (dx < 0 ? 1 : -1));
  touch = null;
}, {passive:true});

const topic = document.querySelector('#topic');
const message = document.querySelector('#message');
const sms = document.querySelector('#sms');
const copy = document.querySelector('#copy');
const feedback = document.querySelector('#feedback');
const enquiries = {
  Sanctuary: message.textContent,
  Fishing: 'Hello Peony Hills, when can we come fishing at the Village Pond? How much does it cost?',
  Photography: 'Hello Peony Hills, could we arrange a photography session? What dates and locations are available?',
  Wedding: 'Hello Peony Hills, we’re planning a wedding. Could we arrange a viewing and discuss guest numbers and pricing?',
  Corporate: 'Hello Peony Hills, we’re organising a team get-together. Could we discuss group sizes, dates and pricing?',
  Stay: 'Hello Peony Hills, could you tell me about campervan parking and Airbnb options, prices and availability?',
  Campervan: 'Hello Peony Hills, could you tell me about campervan parking near the barn, facilities and nightly rates?',
  Airbnb: 'Hello Peony Hills, could you send me the link to your Airbnb listing?',
  Taxidermy: 'Hello Peony Hills, I’m interested in taxidermy. Could you tell me more about what you offer?'
};
function updateMessage() {
  message.textContent = enquiries[topic.value];
  sms.href = 'sms:+64276894969?body=' + encodeURIComponent(message.textContent);
  feedback.textContent = '';
}
topic.addEventListener('change', updateMessage);
document.querySelectorAll('[data-topic]').forEach(link => {
  link.addEventListener('click', () => {
    topic.value = link.dataset.topic;
    updateMessage();
  });
});
copy.hidden = false;
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(message.textContent);
    feedback.textContent = 'Message copied.';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(message);
    feedback.textContent = 'Message selected. Use Copy on your device.';
  }
});
updateMessage();

// Photo gallery: swipe on phones, arrows on larger screens.
const gallery = document.querySelector('.gallery-grid');
if (gallery) {
  const cards = [...gallery.querySelectorAll('.gallery-card')];
  const count = document.querySelector('.gallery-count');
  const go = step => {
    const index = cards.reduce((best,card,i) => Math.abs(card.offsetLeft-gallery.scrollLeft) < Math.abs(cards[best].offsetLeft-gallery.scrollLeft) ? i : best,0);
    gallery.scrollTo({left:cards[Math.max(0, Math.min(cards.length - 1, index + step))].offsetLeft - cards[0].offsetLeft,behavior:'smooth'});
  };
  document.querySelector('.gallery-prev').addEventListener('click', () => go(-1));
  document.querySelector('.gallery-next').addEventListener('click', () => go(1));
  const updateCount = () => {
    const index = cards.reduce((best,card,i) => Math.abs(card.getBoundingClientRect().left-gallery.getBoundingClientRect().left) < Math.abs(cards[best].getBoundingClientRect().left-gallery.getBoundingClientRect().left) ? i : best,0);
    count.textContent = (index+1)+' of '+cards.length;
  };
  gallery.addEventListener('scroll', updateCount, {passive:true});
  gallery.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); }
  });
}
