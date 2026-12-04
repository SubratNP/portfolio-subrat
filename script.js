// Subrat Regmi portfolio · no dependencies · CSP-friendly (no inline JS, no eval).
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const EMAIL = 'subratregmi@proton.me';
  const LINKEDIN = 'https://www.linkedin.com/in/subrat-regmi/';
  const GITHUB = 'https://github.com/SubratNP';

  // ---------- Email helpers: work with or without a desktop mail app ----------
  const enc = encodeURIComponent;
  const gmailUrl = (s = "", b = "") => `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(EMAIL)}&su=${enc(s)}&body=${enc(b)}`;
  const outlookUrl = (s = "", b = "") => `https://outlook.live.com/mail/0/deeplink/compose?to=${enc(EMAIL)}&subject=${enc(s)}&body=${enc(b)}`;
  const mailtoUrl = (s = "", b = "") => `mailto:${EMAIL}?subject=${enc(s)}&body=${enc(b)}`;
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.className = "sr-copy";
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
    ta.remove(); return ok;
  }

  // =========================================================
  // Boot sequence (once per tab session, skippable)
  // =========================================================
  async function boot() {
    let seen = false;
    try { seen = sessionStorage.getItem('booted') === '1'; sessionStorage.setItem('booted', '1'); } catch (_) { /* storage blocked */ }
    if (seen || reduceMotion) return;
    const el = document.createElement('div');
    el.className = 'boot';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="boot-box"></div><p class="boot-skip">press any key to skip</p>';
    document.body.appendChild(el);
    const box = el.firstChild;
    const lines = [
      ['ok', '[  ok  ] resolving subrat.cloud via anycast edge'],
      ['ok', '[  ok  ] TLS 1.3 handshake · X25519 · AES-256-GCM'],
      ['ok', '[  ok  ] evaluating iam/policies/subrat-regmi.json'],
      ['ok', '[  ok  ] WAF rule groups loaded · 0 threats in path'],
      ['ok', '[  ok  ] GuardDuty findings: none'],
      ['hi', '> access granted. welcome.'],
    ];
    let skipped = false;
    const skip = () => { skipped = true; };
    window.addEventListener('keydown', skip, { once: true });
    el.addEventListener('pointerdown', skip, { once: true });
    for (const [cls, text] of lines) {
      if (skipped) break;
      const p = document.createElement('p');
      p.className = cls;
      p.textContent = text;
      box.appendChild(p);
      await sleep(cls === 'hi' ? 420 : 210);
    }
    el.classList.add('done');
    window.removeEventListener('keydown', skip);
    setTimeout(() => el.remove(), 600);
  }

  // =========================================================
  // Name decrypt effect
  // =========================================================
  function scramble(el, delay = 0) {
    const final = el.textContent;
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*<>/\\{}';
    let frame = 0;
    const total = 26 + delay;
    return new Promise((resolve) => {
      const tick = () => {
        frame++;
        el.textContent = final.split('').map((ch, i) => {
          if (frame - delay > i * 3 + 8) return ch;
          return frame < delay ? ch : glyphs[(Math.random() * glyphs.length) | 0];
        }).join('');
        if (frame < total + final.length * 3) requestAnimationFrame(tick);
        else { el.textContent = final; resolve(); }
      };
      tick();
    });
  }

  // =========================================================
  // Rotating role typer
  // =========================================================
  async function typeRoles() {
    const el = $('#roleType');
    if (!el || reduceMotion) return;
    const roles = [
      'cybersecurity researcher @ SecureIQLab',
      'cloud security enthusiast',
      'aws + terraform builder',
      'certified pentester (CAPT)',
      'llm security nerd (CLLMSE)',
    ];
    let i = 0;
    await sleep(2600);
    for (;;) {
      const cur = roles[i % roles.length];
      for (let n = cur.length; n >= 0; n--) { el.textContent = cur.slice(0, n); await sleep(22); }
      i++;
      const next = roles[i % roles.length];
      for (let n = 1; n <= next.length; n++) { el.textContent = next.slice(0, n); await sleep(48); }
      await sleep(2400);
    }
  }

  // =========================================================
  // Nav, menu, scroll spy, reveal, progress
  // =========================================================
  const nav = $('#nav');
  const navLinks = $('#navLinks');
  const menuBtn = $('#menuBtn');
  const progress = $('#progress');
  const setMenu = (open) => {
    navLinks.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
  $$('a', navLinks).forEach((a) => a.addEventListener('click', () => setMenu(false)));

  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 20);
    nav.classList.toggle('hide', y > lastY && y > 400 && !navLinks.classList.contains('open'));
    lastY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const links = $$('a', navLinks);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('section[id]').forEach((s) => spy.observe(s));

  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); reveal.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -60px 0px', threshold: 0.08 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; reveal.observe(el); });

  // Cursor spotlight on cards
  $$('.tl-card, .cert, .stack, .focus li, .arch-info, .edu').forEach((el) => {
    el.classList.add('spot');
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // Live tenure + year
  const tenure = $('#tenure');
  if (tenure) {
    const start = new Date(tenure.dataset.start), now = new Date();
    const months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
    if (months >= 1) {
      const y = Math.floor(months / 12), m = months % 12;
      tenure.textContent = [y && `${y} yr${y > 1 ? 's' : ''}`, m && `${m} mo${m > 1 ? 's' : ''}`].filter(Boolean).join(' ');
    }
  }
  $('#year').textContent = new Date().getFullYear();

  // =========================================================
  // Architecture explorer
  // =========================================================
  const ARCH = {
    internet: { layer: 'untrusted', title: 'The Internet', control: 'Assume every request is hostile until something proves otherwise.', stops: 'Nothing yet. This is where the attackers live.', tf: '# zero trust starts here\nvariable "trusted_networks" {\n  default = []\n}' },
    edge: { layer: 'edge', title: 'CloudFront + WAF + Shield', control: 'Managed WAF rule groups, rate limiting and geo rules in front of everything.', stops: 'SQLi, XSS, bad bots, credential stuffing and volumetric DDoS.', tf: 'resource "aws_wafv2_web_acl" "edge" {\n  scope = "CLOUDFRONT"\n  default_action { allow {} }\n}' },
    alb: { layer: 'public subnet', title: 'Load balancer, TLS 1.3 only', control: 'Modern TLS policy, HTTP to HTTPS redirect, and it only accepts traffic from the CDN.', stops: 'Downgrade attacks, sniffing, and bypassing the WAF by hitting the origin directly.', tf: 'resource "aws_lb_listener" "https" {\n  port       = 443\n  protocol   = "HTTPS"\n  ssl_policy = "ELBSecurityPolicy-TLS13-1-2-2021-06"\n}' },
    app: { layer: 'private subnet', title: 'App containers on ECS', control: 'No public IPs, least-privilege task roles, and security groups that only trust the load balancer.', stops: 'Lateral movement, exposed admin ports, over-privileged containers.', tf: 'resource "aws_security_group_rule" "app_in" {\n  type      = "ingress"\n  from_port = 8080\n  to_port   = 8080\n  source_security_group_id = aws_security_group.alb.id\n}' },
    data: { layer: 'isolated subnet', title: 'RDS, encrypted with KMS', control: 'No route to the internet, encryption at rest with a customer-managed key, private access only.', stops: 'Data exfiltration, leaked snapshots, plaintext backups.', tf: 'resource "aws_db_instance" "main" {\n  storage_encrypted   = true\n  kms_key_id          = aws_kms_key.db.arn\n  publicly_accessible = false\n}' },
    iam: { layer: 'identity', title: 'IAM least privilege', control: 'Scoped roles, no long-lived access keys, MFA everywhere, permission boundaries.', stops: 'Privilege escalation, and limits the blast radius of a leaked credential.', tf: 'resource "aws_iam_role_policy" "app" {\n  # only what the app needs, nothing more\n  role   = aws_iam_role.app.id\n  policy = data.aws_iam_policy_document.app.json\n}' },
    trail: { layer: 'audit', title: 'CloudTrail audit logging', control: 'Multi-region trail with log file validation, shipped to a locked-down bucket.', stops: 'Attackers covering their tracks, and blind incident response.', tf: 'resource "aws_cloudtrail" "org" {\n  is_multi_region_trail      = true\n  enable_log_file_validation = true\n}' },
    guard: { layer: 'detection', title: 'GuardDuty threat detection', control: 'Continuous analysis of VPC flow logs, DNS queries and CloudTrail events.', stops: 'Crypto-mining, recon, compromised instances, stolen credential use.', tf: 'resource "aws_guardduty_detector" "main" {\n  enable = true\n}' },
    hub: { layer: 'posture', title: 'Security Hub', control: 'CIS and AWS Foundational benchmarks scored continuously across accounts.', stops: 'Configuration drift and quiet misconfigurations piling up.', tf: 'resource "aws_securityhub_standards_subscription" "cis" {\n  standards_arn = local.cis_benchmark_arn\n}' },
  };
  const info = $('#archInfo');
  function showNode(key) {
    const d = ARCH[key];
    if (!d) return;
    $$('.node').forEach((n) => n.classList.toggle('active', n.dataset.node === key));
    $('#aiLayer').textContent = `layer · ${d.layer}`;
    $('#aiTitle').textContent = d.title;
    $('#aiControl').textContent = d.control;
    $('#aiStops').textContent = d.stops;
    $('#aiTf').textContent = d.tf;
    info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
  }
  $$('.node').forEach((n) => {
    n.addEventListener('click', () => showNode(n.dataset.node));
    n.addEventListener('mouseenter', () => showNode(n.dataset.node));
    n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showNode(n.dataset.node); } });
  });
  showNode('edge');

  // =========================================================
  // Terraform apply replay
  // =========================================================
  const tfBody = $('#tfBody');
  if (tfBody) {
    const tfLines = tfBody.innerHTML.split('\n');
    let running = false;
    const play = async () => {
      if (running || reduceMotion) return;
      running = true;
      tfBody.innerHTML = '';
      const pre = [
        '<span class="m">Initializing provider plugins...</span>',
        '<span class="m">- Finding subrat/skills versions matching "~&gt; 2026"...</span>',
        '<span class="g">Terraform has been successfully initialized!</span>',
        '',
      ];
      for (const line of [...pre, ...tfLines]) {
        tfBody.insertAdjacentHTML('beforeend', line + '\n');
        await sleep(line.includes('Apply complete') ? 500 : 110);
      }
      running = false;
    };
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) { play(); obs.disconnect(); }
    }, { threshold: 0.4 }).observe(tfBody);
    $('#tfReplay').addEventListener('click', play);
  }

  // =========================================================
  // Interactive shell
  // =========================================================
  const shell = $('#shell'), out = $('#shellOut'), form = $('#shellForm'), input = $('#shellInput');
  const hist = []; let hIdx = 0; let lastFocus = null; let greeted = false;
  const print = (html = '') => { out.insertAdjacentHTML('beforeend', html + '\n'); out.scrollTop = out.scrollHeight; };
  const link = (href, text) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;

  const FILES = {
    'about.txt': () => 'Cloud security enthusiast and cybersecurity researcher at SecureIQLab.\nI validate security products, build on AWS with Terraform, and study\nattacker behaviour so defenses hold up in production.',
    'experience.log': () => CMDS.experience(),
    'skills.tf': () => CMDS['terraform'](['plan']),
    'flag.txt': () => '<span class="g">flag{y0u_f0und_1t_n0w_h1r3_m3}</span>\n<span class="m">submit it with: sudo hire subrat</span>',
    '.secrets': () => '<span class="r">cat: .secrets: Permission denied</span>\n<span class="m">(as it should be. least privilege applies to guests too.)</span>',
  };

  const CMDS = {
    help: () => [
      '<span class="c">available commands</span>',
      '  <span class="g">whoami</span>          who is this guy',
      '  <span class="g">experience</span>      where I work',
      '  <span class="g">skills</span>          what I use',
      '  <span class="g">certs</span>           certifications',
      '  <span class="g">education</span>       where I study',
      '  <span class="g">contact</span>         how to reach me',
      '  <span class="g">ls</span> / <span class="g">cat</span>        poke around the filesystem',
      '  <span class="g">nmap</span>            scan this site',
      '  <span class="g">aws sts get-caller-identity</span>',
      '  <span class="g">terraform plan</span>',
      '  <span class="g">clear</span> / <span class="g">exit</span>',
      '<span class="m">tip: tab completes, ↑ ↓ walks history. there may be a flag.</span>',
    ].join('\n'),
    whoami: () => '<span class="c">Subrat Regmi</span>\ncloud security enthusiast · cybersecurity researcher @ SecureIQLab\nBSc (Hons) Cyber Security · Herald College Kathmandu / Univ. of Wolverhampton',
    about: () => FILES['about.txt'](),
    experience: () => [
      '<span class="g">●</span> Cybersecurity Researcher · SecureIQLab        <span class="m">Jun 2026 – present</span>',
      '    security validation · firewalls · WAAP · GenAI security',
      '<span class="g">●</span> Steering Leader · EthicalHCK                  <span class="m">community</span>',
      '<span class="y">✓</span> Campus Ambassador · Hackviser                 <span class="m">Sep 2025</span>',
    ].join('\n'),
    skills: () => '<span class="c">cloud & iac</span>  AWS · IAM · Terraform · Docker · Linux · Git\n<span class="c">offensive</span>    Burp Suite · Nmap · Metasploit · CTF · LLM red teaming\n<span class="c">defensive</span>    Wireshark · SIEM · IDS/IPS · forensics · networking\n<span class="c">scripting</span>    Python · Bash',
    certs: () => [
      'CLLMSE  Certified LLM Security Expert          Red Team Leaders',
      `CAPT    Certified Associate Pentester          Hackviser  ${link('https://hackviser.com/verify?id=HV-CAPT-HTAA73HF', 'verify')}`,
      `CCEP    Cybersecurity Educator Professional    Red Team Leaders  ${link('https://courses.xa.com/completion/a53197f5cf39663e', 'verify')}`,
      'ICIP    Critical Infrastructure Protection     OPSWAT',
      '        Networking Basics                      Cisco NetAcad',
    ].join('\n'),
    education: () => 'BSc (Hons) Cyber Security\nHerald College Kathmandu · University of Wolverhampton · 2024 – 2027 (expected)',
    contact: () => `email     ${link('mailto:' + EMAIL, EMAIL)}\nlinkedin  ${link(LINKEDIN, 'in/subrat-regmi')}\ngithub    ${link(GITHUB, 'SubratNP')}`,
    email: () => {
      copyText(EMAIL);
      return `copied <span class="g">${EMAIL}</span> to your clipboard.\nopen it in: ${link(gmailUrl(), "gmail")} · ${link(outlookUrl(), "outlook")} · <a href="${mailtoUrl()}">mail app</a>`;
    },
    linkedin: () => { window.open(LINKEDIN, '_blank', 'noopener'); return 'opening linkedin...'; },
    github: () => { window.open(GITHUB, '_blank', 'noopener'); return 'opening github...'; },
    ls: (a) => a.includes('-a') || a.includes('-la')
      ? '<span class="c">.</span>  <span class="c">..</span>  .secrets  about.txt  experience.log  flag.txt  skills.tf'
      : 'about.txt  experience.log  flag.txt  skills.tf',
    cat: (a) => {
      if (!a.length) return 'usage: cat &lt;file&gt;';
      const f = FILES[a[0]];
      return f ? f() : `<span class="r">cat: ${esc(a[0])}: No such file or directory</span>`;
    },
    nmap: async (a) => {
      const target = esc(a.filter((x) => !x.startsWith('-'))[0] || 'subrat.cloud');
      print(`<span class="m">Starting Nmap 7.95 ( https://nmap.org )</span>`);
      await sleep(500);
      print(`Nmap scan report for ${target}\nHost is up (0.0042s latency).\nNot shown: 998 filtered tcp ports (no-response)`);
      await sleep(400);
      return 'PORT    STATE SERVICE\n80/tcp  open  http    <span class="m">→ 301 to https, obviously</span>\n443/tcp open  https   <span class="g">TLS 1.3 · HSTS · strict CSP</span>\n\n<span class="m">Nmap done: 1 IP address (1 host up). Nothing to exploit here. Nice try.</span>';
    },
    aws: (a) => {
      if (a.join(' ') !== 'sts get-caller-identity') return '<span class="m">usage: aws sts get-caller-identity</span>';
      return '{\n  <span class="c">"UserId"</span>: "AIDA-GUEST-READONLY",\n  <span class="c">"Account"</span>: "000000000000",\n  <span class="c">"Arn"</span>: "arn:aws:sts::000000000000:assumed-role/<span class="g">PortfolioVisitor</span>/you"\n}\n<span class="m">role permissions: read-only. you can look, not touch.</span>';
    },
    terraform: (a) => {
      if (a[0] === 'destroy') return '<span class="r">Error: Deny "terraform:Destroy" by SCP "protect-production"</span>';
      if (a[0] !== 'plan' && a[0] !== 'apply') return '<span class="m">usage: terraform plan | apply</span>';
      return '<span class="g">+</span> resource "career" "cloud_security" {\n    focus     = ["aws", "terraform", "iam"]\n    employer  = "SecureIQLab"\n    available = "for the right role"\n  }\n\n<span class="c">Plan:</span> 1 to add, 0 to change, 0 to destroy.';
    },
    sudo: (a) => {
      if (a.join(' ').toLowerCase().startsWith('hire subrat')) {
        const subj = "Let's work together";
        window.open(gmailUrl(subj), "_blank", "noopener");
        copyText(EMAIL);
        return `<span class="g">[sudo] privilege granted. excellent decision.</span>\nopening gmail compose... (address also copied: ${EMAIL})\nno gmail? ${link(outlookUrl(subj), "outlook")} · <a href="${mailtoUrl(subj)}">mail app</a>`;
      }
      return '<span class="r">guest is not in the sudoers file. This incident will be reported.</span>\n<span class="m">(hint: try "sudo hire subrat")</span>';
    },
    rm: () => '<span class="r">AccessDenied: explicit deny on "*:Delete*" for principal guest</span>',
    date: () => new Date().toString(),
    echo: (a) => esc(a.join(' ')),
    history: () => hist.map((h, i) => `${String(i + 1).padStart(3)}  ${esc(h)}`).join('\n') || '(empty)',
    hack: () => 'ethically, of course. try <span class="g">nmap</span> or <span class="g">ls -a</span>.',
    clear: () => { out.innerHTML = ''; return null; },
    exit: () => { closeShell(); return null; },
  };
  CMDS.exp = CMDS.experience; CMDS.edu = CMDS.education; CMDS.cls = CMDS.clear; CMDS.quit = CMDS.exit;

  async function run(raw) {
    const line = raw.trim();
    print(`<span class="g">guest</span>@<span class="c">subrat</span>:~$ <span class="cmd">${esc(line)}</span>`);
    if (!line) return;
    hist.push(line); hIdx = hist.length;
    const [cmd, ...args] = line.split(/\s+/);
    const fn = CMDS[cmd.toLowerCase()];
    if (!fn) { print(`<span class="r">command not found: ${esc(cmd)}</span>  <span class="m">type "help"</span>`); return; }
    input.disabled = true;
    try {
      const res = await fn(args);
      if (res !== null && res !== undefined) print(res);
    } finally {
      input.disabled = false;
      if (!shell.hidden) input.focus();
    }
  }

  function openShell() {
    lastFocus = document.activeElement;
    shell.hidden = false;
    document.body.style.overflow = 'hidden';
    if (!greeted) {
      greeted = true;
      print('<span class="c">subrat.cloud</span> secure shell · <span class="m">session encrypted · read-only guest</span>');
      print('type <span class="g">help</span> to get started.\n');
    }
    setTimeout(() => input.focus(), 30);
  }
  function closeShell() {
    shell.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  $$('[data-open-terminal]').forEach((b) => b.addEventListener('click', () => { setMenu(false); openShell(); }));
  $('#shellClose').addEventListener('click', closeShell);
  shell.addEventListener('click', (e) => { if (e.target === shell) closeShell(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; run(v); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && hist.length) { e.preventDefault(); hIdx = Math.max(0, hIdx - 1); input.value = hist[hIdx]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hIdx = Math.min(hist.length, hIdx + 1); input.value = hist[hIdx] || ''; }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const parts = input.value.split(' ');
      const pool = parts.length > 1 && parts[0] === 'cat' ? Object.keys(FILES) : Object.keys(CMDS);
      const last = parts[parts.length - 1];
      const hits = pool.filter((k) => k.startsWith(last));
      if (hits.length === 1) { parts[parts.length - 1] = hits[0]; input.value = parts.join(' ') + (parts.length === 1 ? ' ' : ''); }
      else if (hits.length > 1) print(`<span class="m">${hits.join('  ')}</span>`);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!shell.hidden) closeShell(); setMenu(false); return; }
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if ((e.key === '`' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) && !typing) {
      e.preventDefault(); shell.hidden ? openShell() : closeShell();
    }
  });

  // =========================================================
  // Contact composer: keeps Gmail / Outlook / mail-app links in sync with the form
  // =========================================================
  const mailer = $('#mailer');
  if (mailer) {
    const status = $('#mailerStatus');
    const say = (msg) => { status.textContent = msg; };
    const compose = () => {
      const name = $('#mName').value.trim();
      const subject = $('#mSubject').value.trim() || (name ? `Hello from ${name}` : 'Hello from your portfolio');
      const msg = $('#mBody').value.trim();
      const body = msg ? `${msg}\n\n— ${name || 'sent from subrat.cloud'}` : '';
      $('#sendGmail').href = gmailUrl(subject, body);
      $('#sendOutlook').href = outlookUrl(subject, body);
      $('#sendMailto').href = mailtoUrl(subject, body);
    };
    mailer.addEventListener('input', compose);
    mailer.addEventListener('submit', (e) => { e.preventDefault(); compose(); window.open($('#sendGmail').href, '_blank', 'noopener'); });
    compose();
    $('#sendMailto').addEventListener('click', () => {
      say('Opening your mail app… nothing happened? Use Gmail, Outlook or copy the address.');
    });
    $('#sendGmail').addEventListener('click', () => say('Gmail compose opened in a new tab.'));
    $('#sendOutlook').addEventListener('click', () => say('Outlook compose opened in a new tab.'));
  }
  $$('#copyEmail, [data-copy-email]').forEach((b) => b.addEventListener('click', async () => {
    const ok = await copyText(EMAIL);
    const status = $('#mailerStatus');
    const msg = ok ? `✓ Copied ${EMAIL}` : `Copy blocked by your browser. The address is ${EMAIL}`;
    if (status) status.textContent = msg;
    const prev = b.textContent; b.textContent = ok ? 'copied ✓' : prev;
    setTimeout(() => { b.textContent = prev; }, 1600);
  }));

  // =========================================================
  // Live security header check (works once served by Cloudflare)
  // =========================================================
  if (location.protocol === 'https:') {
    fetch(location.pathname, { method: 'HEAD', cache: 'no-store' }).then((r) => {
      $$('#hdrs [data-h]').forEach((s) => { if (r.headers.get(s.dataset.h)) s.classList.add('pass'); });
    }).catch(() => {});
  }

  // =========================================================
  // Background: cloud network mesh with packets
  // =========================================================
  const canvas = $('#mesh');
  const ctx = canvas.getContext('2d');
  let w, h, dpr, nodes = [], packets = [], raf;
  const mouse = { x: -9999, y: -9999 };
  const LINK = 170;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = innerWidth * dpr;
    h = canvas.height = innerHeight * dpr;
    const count = Math.round(Math.min(90, (innerWidth * innerHeight) / 16000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25 * dpr, vy: (Math.random() - 0.5) * 0.25 * dpr,
      r: (Math.random() * 1.4 + 0.8) * dpr, hub: Math.random() < 0.08,
    }));
    packets = [];
  }
  function spawnPacket() {
    const a = nodes[(Math.random() * nodes.length) | 0];
    let best = null, bd = Infinity;
    for (const b of nodes) {
      if (b === a) continue;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < LINK * dpr && d < bd) { bd = d; best = b; }
    }
    if (best) packets.push({ a, b: best, t: 0, speed: 0.012 + Math.random() * 0.012, bad: Math.random() < 0.06 });
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    const L = LINK * dpr;
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
    }
    ctx.lineWidth = dpr * 0.6;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < L) {
          ctx.strokeStyle = `rgba(90,170,255,${(1 - d / L) * 0.18})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const n of nodes) {
      const md = Math.hypot(n.x - mouse.x * dpr, n.y - mouse.y * dpr);
      const glow = md < 160 * dpr ? 1 - md / (160 * dpr) : 0;
      ctx.fillStyle = n.hub ? `rgba(154,140,255,${0.6 + glow * 0.4})` : `rgba(62,230,255,${0.35 + glow * 0.6})`;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r * (n.hub ? 1.8 : 1) + glow * 2 * dpr, 0, Math.PI * 2); ctx.fill();
    }
    if (packets.length < 14 && Math.random() < 0.15) spawnPacket();
    packets = packets.filter((p) => {
      p.t += p.speed;
      const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
      ctx.fillStyle = p.bad ? 'rgba(255,107,129,.95)' : 'rgba(43,255,168,.9)';
      ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 8 * dpr;
      ctx.beginPath(); ctx.arc(x, y, 1.8 * dpr, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      return p.t < (p.bad ? 0.55 : 1); // "blocked" packets die midway
    });
  }
  const loop = () => { draw(); raf = requestAnimationFrame(loop); };
  const start = () => { cancelAnimationFrame(raf); reduceMotion ? draw() : loop(); };
  resize(); start();
  window.addEventListener('resize', () => { resize(); start(); });
  window.addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else start(); });

  // =========================================================
  // Startup choreography
  // =========================================================
  boot().then(() => {
    if (!reduceMotion) $$('[data-scramble]').forEach((el, i) => scramble(el, i * 10));
    typeRoles();
  });

  console.log('%c subrat.cloud ', 'background:#3ee6ff;color:#05070d;font-weight:700;font-family:monospace;padding:4px 8px;border-radius:4px');
  console.log('%cPoking around devtools? Good instinct. Press ` on the page for a real shell, or email ' + EMAIL, 'color:#2bffa8;font-family:monospace');
})();
