/**
 * Markup of the murda moshari ad landing, 1:1 from the approved round 6 sample (2026-12-05).
 * Static HTML rendered on the server; the runtime binds to it by id. {{TOKENS}} are filled by
 * buildMurdaMarkup() with live prices and delivery charges from the shop.
 */
const TEMPLATE = `<a class="skip" href="#order">অর্ডারে যান</a>
<div class="world" id="world" aria-hidden="true"><img src="/murda/v/top.jpg" alt="" id="still"><canvas id="gl"></canvas></div>
<div class="light" id="light"><i class="l"></i><i class="r"></i></div>
<audio id="aud" src="/murda/a/film.mp3" preload="none" loop></audio>

<nav class="nav" id="nav" aria-label="প্রধান">
<div class="navin">
<a class="brand" href="#top"><span class="mark" role="img" aria-label="Alma Online Shop"></span>Alma Online Shop</a>
<div class="links"><a href="#grief">মুহূর্ত</a><a href="#measure">মাপ</a><a href="#easy">ব্যবহার</a><a href="#gift">হাদিয়া</a></div>
<div class="right">
<button class="snd" id="snd" type="button" aria-pressed="false" aria-label="শব্দ চালু করুন"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg><span class="eq"><i></i><i></i><i></i><i></i></span><span id="sndT">শব্দ</span></button>
<a class="btn sm" href="#order">অর্ডার<span class="dot"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg></span></a>
</div>
<i class="prog" id="prog"></i>
</div>
</nav>

<main id="top">
<section class="scene" id="hero" data-scene="0">
<div class="copy">
<p class="label fade">স্মার্ট মুর্দা মশারি</p>
<h1 class="h1 split">শেষ বিদায় হোক পূর্ণ পর্দা আর সম্মানে</h1>
<div class="buy fade">
<div class="price"><b>{{PRICE}}</b>{{COMPARE}}</div>
<a class="btn mag" href="#order" id="heroCta">অর্ডার করুন<span class="dot"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7"/></svg></span></a>
</div>
<div class="trust fade"><span>পণ্য হাতে পেয়ে টাকা</span><span>সারাদেশে ডেলিভারি</span><span>অগ্রিম লাগবে না</span></div>
</div>
<button class="listen" id="listen" type="button"><span class="ring"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span>পুরো ভিডিও দেখুন <small>৫০ সে.</small></button>
</section>

<section class="scene tall R" id="grief" data-scene="1" aria-label="সেই মুহূর্ত">
<div class="stick"><div class="copy"><div class="lines">
<p class="line split"><small>যিনি সারাজীবন আগলে রেখেছেন</small>আজ তিনি নিথর</p>
<p class="line split">তাঁর শেষ গোসল, খোলা উঠানে</p>
<p class="line split">এত মানুষের ভিড়ে, চাদর আর শাড়ির আড়ালে</p>
<p class="line q split">পর্দাটুকু কি থাকে?</p>
</div></div></div>
</section>

<section class="scene tall" id="measure" data-scene="2" aria-label="মাপ ও সুবিধা">
<div class="stick"><div class="copy">
<div class="nums" aria-label="লম্বা ১০.৫, চওড়া ৬.৫, উঁচু ৬.৫ ফুট">
<div><b data-to="10.5">১০.৫</b><span>ফুট লম্বা</span></div>
<div><b data-to="6.5">৬.৫</b><span>ফুট চওড়া</span></div>
<div><b data-to="6.5">৬.৫</b><span>ফুট উঁচু</span></div>
</div>
<div class="feats">
<div class="feat"><i>০১</i><h3>চারদিক সম্পূর্ণ ঢাকা</h3><p>ভেতরের কিছুই বাইরে থেকে দেখা যাবে না।</p></div>
<div class="feat"><i>০২</i><h3>উপরে নেট</h3><p>বাতাস ও আলো ঢুকবে, কিন্তু দৃষ্টি যাবে না।</p></div>
<div class="feat"><i>০৩</i><h3>আলাদা দরজা</h3><p>গোসল করানোর জন্য সহজে ঢোকা ও বের হওয়া।</p></div>
</div>
</div></div>
</section>

<section class="scene mid R" id="easy" data-scene="3">
<div class="stick"><div class="copy">
<h2 class="h2 split">টাঙানো সহজ। রেখে দেওয়াও সহজ।</h2>
<div class="tags fade"><span><b>১০টি</b> হুক</span><span>মজবুত কাপড়</span><span>ভাঁজ করে ব্যাগে রাখা যায়</span></div>
</div></div>
</section>

<section class="scene mid" id="gift" data-scene="4">
<div class="stick"><div class="copy">
<p class="label fade">সদকায়ে জারিয়াহ</p>
<h2 class="h2 split" style="margin-top:12px">মসজিদ ও গ্রামের জন্য হাদিয়া</h2>
<p class="sub fade">একটি মশারি এলাকার মসজিদে দান করুন। যতদিন কাজে আসবে, ততদিন সওয়াব পৌঁছাবে, ইনশাআল্লাহ।</p>
<p class="fade" style="margin-top:18px"><a class="tlink" href="#order" id="giftLink">দানের জন্য অর্ডার করুন</a></p>
</div></div>
</section>

<section class="order" id="order">
<div class="box">
<div class="row">
<figure><img src="/murda/m/cloth.jpg" alt="মশারির মজবুত কালো কাপড় ও নেট" loading="lazy"><b>কাপড় ও নেট</b></figure>
<figure><img src="/murda/m/hook.jpg" alt="মশারির ফিতা ও হুক" loading="lazy"><b>১০টি হুক</b></figure>
<figure><img src="/murda/m/bags.jpg" alt="ব্যাগে ভাঁজ করা মশারি" loading="lazy"><b>রাখার ব্যাগ</b></figure>
</div>
<div class="txt">
<p class="label" style="color:#8a6c33">প্যাকেজে যা পাবেন</p>
<h3 style="margin-top:10px">একবার কিনলে বহু পরিবারের কাজে আসবে</h3>
<ul style="margin-top:16px">
<li><span><strong>চারদিক ঢাকা মশারি,</strong> লম্বা ১০.৫ × চওড়া ৬.৫ × উঁচু ৬.৫ ফুট</span></li>
<li><span><strong>উপরে নেট,</strong> বাতাস ও আলো ঢোকে, দৃষ্টি যায় না</span></li>
<li><span><strong>আলাদা দরজা,</strong> গোসল করাতে সহজে ঢোকা ও বের হওয়া</span></li>
<li><span><strong>হুক ও ব্যাগ,</strong> ভাঁজ করে বছরের পর বছর রাখা যায়</span></li>
</ul>
</div>
</div>
<div class="ogrid">
<div class="ohead">
<p class="label">ক্যাশ অন ডেলিভারি</p>
<h2>অর্ডার করুন</h2>
<p>নাম, মোবাইল আর ঠিকানা দিন। পণ্য হাতে পেয়ে টাকা দেবেন।</p>
<div class="big">{{PRICE}}{{COMPARE}}</div>
</div>
<div class="panel" id="panel">
<form id="form" novalidate>
<div class="f" id="fName"><label for="name">আপনার নাম</label><input id="name" autocomplete="name" placeholder="যেমন: আব্দুল করিম"><div class="msg">নামটি লিখুন।</div></div>
<div class="f" id="fPhone"><label for="phone">মোবাইল নম্বর</label><input id="phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="০১XXXXXXXXX"><div class="msg">১১ সংখ্যার মোবাইল নম্বর দিন, যেমন ০১৭১২৩৪৫৬৭৮।</div></div>
<div class="f" id="fAddr"><label for="addr">পুরো ঠিকানা</label><textarea id="addr" autocomplete="street-address" placeholder="বাসা/গ্রাম, রোড, থানা, জেলা"></textarea><div class="msg">থানা ও জেলাসহ ঠিকানা লিখুন।</div></div>
<div class="f"><span class="lab">ডেলিভারি</span><div class="choice" role="radiogroup" aria-label="ডেলিভারি">
<label class="ch"><input type="radio" name="zone" value="{{DHAKA_V}}"><span>ঢাকা সিটির ভিতরে<small>{{DHAKA}}</small></span></label>
<label class="ch"><input type="radio" name="zone" value="{{OUT_V}}" checked><span>ঢাকা সিটির বাইরে<small>{{OUT}}</small></span></label>
</div></div>
<div class="f row2">
<div><span class="lab">কয়টি</span><div class="qty"><button type="button" id="minus" aria-label="একটি কম">−</button><output id="q" aria-live="polite">১</output><button type="button" id="plus" aria-label="একটি বেশি">+</button></div></div>
<div><span class="lab">কার জন্য</span><div class="chips2" role="radiogroup" aria-label="কার জন্য">
<label class="ch"><input type="radio" name="for" value="family" checked><span>নিজের পরিবার</span></label>
<label class="ch"><input type="radio" name="for" value="mosque" id="forMosque"><span>মসজিদে দান</span></label>
</div></div>
</div>
<div class="sum" aria-live="polite">
<div><span>মশারি × <span id="sq">১</span></span><span id="sp">{{PRICE}}</span></div>
<div><span>ডেলিভারি</span><span id="sd">{{OUT}}</span></div>
<div class="tot"><span>মোট</span><span class="odo"><i aria-hidden="true">৳</i><span class="odo" id="odo"></span></span></div>
</div>
<button class="btn dark wide mag" id="submit" style="margin-top:22px"><span id="sLabel">অর্ডার নিশ্চিত করুন</span><span class="dot"><span class="spin"></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></button>
<div class="promise"><span><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>ক্যাশ অন ডেলিভারি</span><span><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>অগ্রিম লাগবে না</span><span><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>সারাদেশে ডেলিভারি</span></div>
<a class="wa" id="waOrder" href="https://wa.me/8801307777733" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>অথবা WhatsApp-এ অর্ডার করুন</a>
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
</div>
</div>
</section>

<section class="faq">
<div class="in">
<h2>সাধারণ প্রশ্ন</h2>
<details><summary>মাপ কত?</summary><p>লম্বা ১০.৫ ফুট, চওড়া ৬.৫ ফুট, উঁচু ৬.৫ ফুট।</p></details>
<details><summary>টাকা কখন দেব?</summary><p>পণ্য হাতে পেয়ে। ঢাকা সিটিতে ডেলিভারি {{DHAKA}}, বাইরে {{OUT}}।{{FREE_NOTE}}</p></details>
<details><summary>রেখে দেওয়া যায়?</summary><p>হ্যাঁ। ভাঁজ করে ব্যাগে রাখা যায়, বছরের পর বছর।</p></details>
<details><summary>মসজিদে দান করতে চাইলে?</summary><p>অর্ডারের সময় "মসজিদে দান" বেছে নিন, ঠিকানায় মসজিদের ঠিকানা দিন।</p></details>
</div>
</section>
</main>

<footer class="foot">যেকোনো প্রশ্নে, সকাল ৯টা থেকে রাত ১০টা<br>
<a href="https://wa.me/8801307777733" target="_blank" rel="noopener" class="tlink" style="color:var(--iv)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>WhatsApp: +৮৮০ ১৩০৭-৭৭৭৭৩৩</a>
<p>© ALMA Lifestyle · almatraders.com</p>
</footer>

<div class="film" id="film" role="dialog" aria-modal="true" aria-label="মুর্দা মশারির পুরো ভিডিও">
<video id="fv" playsinline preload="none" poster="/murda/f/film.jpg" data-src="/murda/f/film.mp4"></video>
<button class="tap" id="ftap" type="button" aria-label="ভিডিও থামান বা চালান"></button>
<i class="fp" id="fp"></i>
<span class="cur l"></span><span class="cur r"></span>
<button class="x" id="fx" type="button" aria-label="ভিডিও বন্ধ করুন"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
<div class="fbar"><b>{{PRICE}}</b><a class="btn" href="#order" id="forder">অর্ডার করুন<span class="dot"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7"/></svg></span></a></div>
</div>

<div class="bar" id="bar"><b>{{PRICE}}</b><a class="btn" href="#order">অর্ডার করুন<span class="dot"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7"/></svg></span></a></div>
`;

export function buildMurdaMarkup(tokens: Record<string, string>): string {
  return TEMPLATE.replace(/\{\{([A-Z_]+)\}\}/g, (_, key: string) => tokens[key] ?? '');
}
