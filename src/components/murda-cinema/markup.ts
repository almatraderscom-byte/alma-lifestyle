/**
 * Markup of the murda moshari ad landing — the full-video design the owner approved on 2026-12-06
 * (Artifact "মুর্দা মশারি · নতুন ডিজাইন"), shipped 1:1, plus the owner's same-day ask: orders for a
 * mosque ship free, and that is shown on the hadiya card and in the form.
 * Static HTML rendered on the server; the runtime binds to it by id. {{TOKENS}} are filled by
 * buildMurdaMarkup() with live prices and delivery charges from the shop.
 */
const ARROW_DOWN = (s: number) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7"/></svg>`;
const WA_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>';

const TEMPLATE = `<div class="bg" id="bg" aria-hidden="true">
<img src="/murda/f/film.jpg" alt="" fetchpriority="high">
<video id="v" src="/murda/f/film.mp4" poster="/murda/f/film.jpg" playsinline webkit-playsinline muted autoplay loop preload="auto" disablepictureinpicture disableremoteplayback x-webkit-airplay="deny"></video>
</div>
<i class="vp" id="vp"></i>
<div class="cur l" aria-hidden="true"><i></i></div><div class="cur r" aria-hidden="true"><i></i></div>

<header class="nav"><div class="navin">
<a class="brand" href="#top"><span class="mark" role="img" aria-label="Alma Online Shop"></span>Alma Online Shop</a>
<button class="snd" id="snd" type="button" aria-pressed="false" aria-label="শব্দ চালু বা বন্ধ করুন"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg><span class="eq"><i></i><i></i><i></i><i></i></span><span id="sndT">শব্দ</span></button>
<a class="btn sm" href="#order">অর্ডার<span class="dot"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg></span></a>
</div></header>

<main id="top">
<section class="hero">
<p class="label fade">স্মার্ট মুর্দা মশারি</p>
<h1 class="h1" id="h1">শেষ বিদায় হোক পূর্ণ পর্দা আর সম্মানে</h1>
<div class="buy fade">
<div class="price">{{PRICE}}{{COMPARE}}</div>
<a class="btn" href="#order" id="heroCta">অর্ডার করুন<span class="dot">${ARROW_DOWN(18)}</span></a>
</div>
<div class="trust fade"><span>পণ্য হাতে পেয়ে টাকা</span><span>অগ্রিম লাগবে না</span><span>সারাদেশে ডেলিভারি</span></div>
</section>

<section class="ch"><div class="glass rv">
<div class="lines">
<p><small>যিনি সারাজীবন আগলে রেখেছেন</small>আজ তিনি নিথর</p>
<p>তাঁর শেষ গোসল, খোলা উঠানে</p>
<p>এত মানুষের ভিড়ে, চাদর আর শাড়ির আড়ালে</p>
<p class="q">পর্দাটুকু কি থাকে?</p>
</div>
<p class="ans"><b>স্মার্ট মুর্দা মশারি</b> চারদিক থেকে পুরো ঢেকে রাখে। ভেতরের কিছুই বাইরে থেকে দেখা যায় না, শেষ গোসল হয় পূর্ণ পর্দা আর সম্মানে।</p>
</div></section>

<section class="ch"><div class="glass rv">
<p class="label">মাপ ও সুবিধা</p>
<div class="nums" aria-label="লম্বা ১০.৫, চওড়া ৬.৫, উঁচু ৬.৫ ফুট">
<div><b data-to="10.5">১০.৫</b><span>ফুট লম্বা</span></div>
<div><b data-to="6.5">৬.৫</b><span>ফুট চওড়া</span></div>
<div><b data-to="6.5">৬.৫</b><span>ফুট উঁচু</span></div>
</div>
<div class="feats">
<div class="feat"><img src="/murda/v/top.jpg" alt="উপর থেকে দেখা চারদিক ঢাকা মশারি" loading="lazy"><div><h3>চারদিক সম্পূর্ণ ঢাকা</h3><p>ভেতরের কিছুই বাইরে থেকে দেখা যাবে না।</p></div></div>
<div class="feat"><img src="/murda/m/cloth.jpg" alt="মশারির কাপড় ও উপরের নেট" loading="lazy"><div><h3>উপরে নেট</h3><p>বাতাস ও আলো ঢুকবে, কিন্তু দৃষ্টি যাবে না।</p></div></div>
<div class="feat"><img src="/murda/v/setup.jpg" alt="মশারি টাঙানো হচ্ছে" loading="lazy"><div><h3>আলাদা দরজা</h3><p>গোসল করাতে সহজে ঢোকা ও বের হওয়া।</p></div></div>
</div>
</div></section>

<section class="ch"><div class="glass rv">
<p class="label">প্যাকেজে যা পাবেন</p>
<h2 class="h2" style="margin-top:8px">টাঙানো সহজ। রেখে দেওয়াও সহজ।</h2>
<div class="strip" tabindex="0" aria-label="প্যাকেজের ছবি">
<figure><img src="/murda/v/measure.jpg" alt="মাঠে টাঙানো মশারি" loading="lazy"><b>পুরো মশারি</b></figure>
<figure><img src="/murda/m/hook.jpg" alt="ফিতা ও হুক" loading="lazy"><b>১০টি হুক ও ফিতা</b></figure>
<figure><img src="/murda/m/bags.jpg" alt="রাখার ব্যাগ" loading="lazy"><b>রাখার ব্যাগ</b></figure>
</div>
<div class="tags"><span><b>১০টি</b> হুক</span><span>মজবুত কাপড়</span><span>ভাঁজ করে বছরের পর বছর রাখা যায়</span></div>
</div></section>

<section class="order" id="order"><div class="op rv" id="panel">
<form id="form" novalidate>
<p class="label">ক্যাশ অন ডেলিভারি</p>
<h2>অর্ডার করুন</h2>
<p class="lead">নাম, মোবাইল আর ঠিকানা দিন। পণ্য হাতে পেয়ে টাকা দেবেন।</p>
<div class="big">{{PRICE}}{{COMPARE}}</div>
<div class="f" id="fName"><label for="name">আপনার নাম</label><input id="name" autocomplete="name" autocapitalize="words" enterkeyhint="next" placeholder="যেমন: আব্দুল করিম"><div class="msg">নামটি লিখুন।</div></div>
<div class="f" id="fPhone"><label for="phone">মোবাইল নম্বর</label><input id="phone" type="tel" inputmode="numeric" autocomplete="tel" enterkeyhint="next" placeholder="০১XXXXXXXXX"><div class="msg">১১ সংখ্যার মোবাইল নম্বর দিন, যেমন ০১৭১২৩৪৫৬৭৮।</div></div>
<div class="f" id="fAddr"><label for="addr">পুরো ঠিকানা</label><textarea id="addr" autocomplete="street-address" enterkeyhint="done" placeholder="বাসা/গ্রাম, রোড, থানা, জেলা"></textarea><div class="msg">থানা ও জেলাসহ ঠিকানা লিখুন।</div></div>
<div class="f"><span class="lab">কার জন্য</span><div class="two" role="radiogroup" aria-label="কার জন্য">
<label class="c"><input type="radio" name="for" value="family" checked><span>নিজের পরিবার</span></label>
<label class="c gold"><input type="radio" name="for" value="mosque" id="forMosque"><span>মসজিদে দান<small class="free">ডেলিভারি ফ্রি</small></span></label>
</div>
<p class="mnote" id="mnote">মসজিদের জন্য অর্ডারে ডেলিভারি চার্জ লাগবে না। ঠিকানায় মসজিদের নাম ও ঠিকানা দিন।</p></div>
<div class="f" id="fZone"><span class="lab">ডেলিভারি</span><div class="two" role="radiogroup" aria-label="ডেলিভারি">
<label class="c"><input type="radio" name="zone" value="dhaka"><span>ঢাকা সিটির ভিতরে<small data-fee="{{DHAKA}}">{{DHAKA}}</small></span></label>
<label class="c"><input type="radio" name="zone" value="outside" checked><span>ঢাকা সিটির বাইরে<small data-fee="{{OUT}}">{{OUT}}</small></span></label>
</div></div>
<div class="f"><div class="qrow"><span class="lab">কয়টি</span><div class="qty"><button type="button" id="minus" aria-label="একটি কম">−</button><output id="q" aria-live="polite">১</output><button type="button" id="plus" aria-label="একটি বেশি">+</button></div></div></div>
<div class="sum" aria-live="polite">
<div><span>মশারি × <span id="sq">১</span></span><span id="sp">{{PRICE}}</span></div>
<div><span>ডেলিভারি</span><span id="sd">{{OUT}}</span></div>
<div class="tot"><span>মোট</span><b id="st"></b></div>
</div>
<button class="btn dark" id="submit"><span id="sLabel">অর্ডার নিশ্চিত করুন</span><span class="dot"><span class="spin"></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></button>
<div class="promise"><span>ক্যাশ অন ডেলিভারি</span><span>অগ্রিম লাগবে না</span><span>সারাদেশে ডেলিভারি</span></div>
<a class="wa" id="waOrder" href="https://wa.me/8801307777733" target="_blank" rel="noopener">${WA_ICON}অথবা WhatsApp-এ অর্ডার করুন</a>
<div class="fail" id="fail" role="alert">অর্ডার পাঠানো যায়নি। ইন্টারনেট দেখে আবার চাপুন, অথবা WhatsApp-এ লিখুন: +৮৮০ ১৩০৭-৭৭৭৭৩৩</div>
</form>
<div class="done" role="status">
<svg class="seal" viewBox="0 0 110 110" aria-hidden="true"><circle pathLength="1" cx="55" cy="55" r="50"/><path pathLength="1" d="M36 56l13 13 26-28"/></svg>
<div class="no" id="ono"></div>
<h3>আপনার অর্ডার পৌঁছেছে</h3>
<p id="osum"></p>
<p>পণ্য হাতে পেয়ে টাকা দেবেন। কোনো প্রশ্ন থাকলে WhatsApp-এ লিখুন।</p>
<p class="thx">জাযাকাল্লাহু খাইরান</p>
</div>
</div></section>

<section class="ch"><div class="glass gift rv">
<img src="/murda/v/mosque.jpg" alt="মসজিদ" loading="lazy">
<div class="in">
<p class="label">সদকায়ে জারিয়াহ</p>
<h2 class="h2" style="margin-top:8px">মসজিদ ও গ্রামের জন্য হাদিয়া</h2>
<p class="s">একটি মশারি এলাকার মসজিদে দান করুন। যতদিন কাজে আসবে, ততদিন সওয়াব পৌঁছাবে, ইনশাআল্লাহ।</p>
<p class="freebadge"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg>মসজিদের জন্য অর্ডারে ডেলিভারি ফ্রি</p>
<a class="tl" href="#order" id="giftLink">দানের জন্য অর্ডার করুন</a>
</div>
</div></section>

<section class="ch faq"><div class="glass rv">
<h2>সাধারণ প্রশ্ন</h2>
<details><summary>মাপ কত?</summary><p>লম্বা ১০.৫ ফুট, চওড়া ৬.৫ ফুট, উঁচু ৬.৫ ফুট।</p></details>
<details><summary>টাকা কখন দেব?</summary><p>পণ্য হাতে পেয়ে। ঢাকা সিটিতে ডেলিভারি {{DHAKA}}, বাইরে {{OUT}}।{{FREE_NOTE}}</p></details>
<details><summary>রেখে দেওয়া যায়?</summary><p>হ্যাঁ। ভাঁজ করে ব্যাগে রাখা যায়, বছরের পর বছর।</p></details>
<details><summary>মসজিদে দান করতে চাইলে?</summary><p>অর্ডারের সময় "মসজিদে দান" বেছে নিন, ঠিকানায় মসজিদের ঠিকানা দিন। মসজিদের জন্য অর্ডারে ডেলিভারি ফ্রি।</p></details>
</div></section>
</main>

<footer class="foot">যেকোনো প্রশ্নে, সকাল ৯টা থেকে রাত ১০টা<br><a href="https://wa.me/8801307777733" target="_blank" rel="noopener">${WA_ICON}WhatsApp: +৮৮০ ১৩০৭-৭৭৭৭৩৩</a><p>© ALMA Online Shop · almatraders.com</p></footer>

<div class="sbar" id="sbar"><b>{{PRICE}}</b><a class="btn" href="#order">অর্ডার করুন<span class="dot">${ARROW_DOWN(16)}</span></a></div>
`;

export function buildMurdaMarkup(tokens: Record<string, string>): string {
  return TEMPLATE.replace(/\{\{([A-Z_]+)\}\}/g, (_, key: string) => tokens[key] ?? '');
}
