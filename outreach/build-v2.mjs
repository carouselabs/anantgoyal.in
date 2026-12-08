// Builds the December 2026 cold-outreach emails (five templates) for Anant
// Goyal's email design services, approved as designs on the canvas
// "England leads – cold email templates".
//
//   node outreach/build-v2.mjs                 builds outreach/dist-v2/
//   ASSETS_BASE=file:///D:/.../outreach-v2 node outreach/build-v2.mjs
//                                              same, with local pictures (for checking before the site is published)
//
// Each email comes out four ways:
//   <slug>.html               the email on its own (its buttons reply to hello@anantgoyal.in)
//   <slug>.carouselabs.html   CarouseLabs' copy: buttons link to "__REPLY_LINK__", filled in when sent
//   <slug>.txt                plain-text version
//   <slug>.reply.txt          what a button's reply starts with (templates with a reply button)
//
// Merge fields, filled in for each lead by CarouseLabs (columns of the uploaded
// lead file): {{firstName}}, {{company}}, {{opener}} (one sentence about them),
// {{rebuild}} (template 03: what to send for the free rebuild).
// The pictures live in public/email-assets/outreach-v2/ (made from the portfolio
// previews); publish the site so https://anantgoyal.in/email-assets/outreach-v2/ serves them.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { layout, row, text, image, button, media, cells, esc } from "../emails/lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, "dist-v2");

// ── Shared details ─────────────────────────────────────────────────────────
const ME = {
  name: "Anant Goyal",
  role: "Email design & development",
  website: "https://anantgoyal.in",
  websiteLabel: "anantgoyal.in",
  work: "https://anantgoyal.in/email-design",
  workLabel: "anantgoyal.in/email-design",
  email: "hello@anantgoyal.in",
  // US law (CAN-SPAM) needs a postal address in every commercial email sent to
  // people in the US. Fill this in before sending to US leads.
  postalAddress: "Anant Goyal · Jaipur, Rajasthan, India",
};

const ASSETS = process.env.ASSETS_BASE ?? "https://anantgoyal.in/email-assets/outreach-v2";
const AVATAR = process.env.ASSETS_BASE ? `${ASSETS}/../outreach/avatar.png` : "https://anantgoyal.in/email-assets/outreach/avatar.png";
const FONTS = "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap";
const SANS = "'Instrument Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const SERIF = "'Instrument Serif',Georgia,'Times New Roman',serif";
const C = { ink: "#100C33", body: "#2A2650", ink2: "#46426B", ink3: "#5C5884", mist: "#F4F3FC", line: "#E5E2F4", white: "#FFFFFF", violet: "#7B3AEE", lav: "#EDEBFF", night: "#0B0920", night2: "#15122F", lime: "#D4FF5C", soft: "#C9C6E6", green: "#1F8F45" };

// ── Pieces ─────────────────────────────────────────────────────────────────
const P = (html, opts = {}) => text(html, { font: SANS, size: 16, lh: 26, color: C.body, ...opts });
const strong = (html, opts = {}) => P(html, { color: C.ink, weight: 600, ...opts });
const gap = (h) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="height:${h}px;line-height:${h}px;font-size:${h}px;">&nbsp;</td></tr></table>`;
const a = (href, label, extra = "") => `<a href="${href}" style="color:${C.violet};font-weight:600;${extra}">${label}</a>`;
const panel = (inner, { bg = C.mist, pad = "16px", border = `1px solid ${C.line}`, radius = 20, extraStyle = "" } = {}) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td bgcolor="${bg}" style="background-color:${bg};${border ? `border:${border};` : ""}border-radius:${radius}px;padding:${pad};${extraStyle}">${inner}</td></tr></table>`;
const pill = (label, bg, color) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td bgcolor="${bg}" style="background-color:${bg};border-radius:999px;padding:4px 10px;font-family:${SANS};font-size:12px;line-height:16px;font-weight:700;color:${color};">${label}</td></tr></table>`;
const pic = (file, alt, w, h) => image({ src: `${ASSETS}/${file}`, alt, width: w, height: h, radius: 12, bg: C.white });

function signature() {
  const avatar = image({ src: AVATAR, alt: "", width: 36, height: 36, radius: 36, fluid: false });
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid ${C.line};font-size:0;line-height:0;height:1px;">&nbsp;</td></tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding-top:18px;">
${media({
  icon: avatar,
  iconWidth: 36,
  gap: 12,
  valign: "middle",
  html: `${text(esc(ME.name), { font: SANS, size: 14, lh: 20, color: C.ink, weight: 700 })}
${text(`${esc(ME.role)} &middot; <a href="${ME.website}" style="color:${C.violet};text-decoration:none;font-weight:600;">${ME.websiteLabel}</a>`, { font: SANS, size: 13, lh: 18, color: C.ink3 })}`,
})}
</td></tr></table>`;
}

/** The whole email: one white card holding the letter, then the footer. */
function frame(t, blocks) {
  const card = blocks.join(`\n${gap(16)}\n`);
  const body = [
    row(card, { bg: C.white, pad: "40px 44px 36px 44px", radius: "24px" }),
    row(
      ME.postalAddress ? text(esc(ME.postalAddress), { font: SANS, size: 12, lh: 19, color: C.ink3, align: "center" }) : "",
      { pad: "16px 24px 0 24px", align: "center" },
    ),
  ].join("\n");
  return layout({
    title: t.subject,
    preheader: t.preheader,
    bg: C.mist,
    fonts: FONTS,
    body,
    outerPad: "24px 8px",
    css: `.outer{padding:8px 6px !important;}
    .px{padding-left:22px !important;padding-right:22px !important;}
    .card-pad{padding:22px 18px !important;}`,
  });
}

// ── The five templates ─────────────────────────────────────────────────────
// Every one starts: "Hi {{firstName}}," then {{opener}}, the sentence written for that person.
const hi = () => P("Hi {{firstName}},");
const sign = () => [P("Anant"), signature()];
const checks = (items, color = C.green, textColor = C.ink2) =>
  text(items.map((s) => `<span style="color:${color};font-weight:700;">&#10003;</span>&nbsp;${esc(s)}`).join("&nbsp;&nbsp;&nbsp; "), { font: SANS, size: 13, lh: 22, color: textColor, weight: 600 });

const TEMPLATES = [
  {
    slug: "t1-note",
    name: "01 The note",
    audience: "All brands",
    subject: "A quick idea for {{company}}",
    preheader: "Hand-coded, on-brand emails your team can reuse.",
    blocks: (reply) => [
      hi(),
      P("{{opener}} If your team could use an extra pair of hands on email design, that's what I do."),
      P("I'm Anant, an email designer and developer. I design emails for your brand, hand-code them and set them up as reusable templates in Klaviyo or whatever platform you use. Each one is checked in Gmail, Outlook, Apple Mail and Yahoo before you see it."),
      P(`Some recent work: ${a(ME.work, ME.workLabel, "text-decoration:underline;")}`),
      strong("Worth trying me on your next campaign?"),
      ...sign(),
    ],
    text: () => [
      "Hi {{firstName}},",
      "{{opener}} If your team could use an extra pair of hands on email design, that's what I do.",
      "I'm Anant, an email designer and developer. I design emails for your brand, hand-code them and set them up as reusable templates in Klaviyo or whatever platform you use. Each one is checked in Gmail, Outlook, Apple Mail and Yahoo before you see it.",
      `Some recent work: ${ME.work}`,
      "Worth trying me on your next campaign?",
    ],
  },
  {
    slug: "t2-proof",
    name: "02 Note + proof",
    audience: "All brands",
    subject: "Email templates for the {{company}} team",
    preheader: "Three examples inside, each hand-coded and tested in four inboxes.",
    blocks: (reply) => [
      hi(),
      P("{{opener}} Every send goes out faster when it starts from on-brand templates your team can rearrange."),
      P("That's what I design and build. Three recent emails:"),
      panel(
        cells(
          [
            ["proof-sale.jpg", "A seasonal sale email", "Seasonal sale"],
            ["proof-welcome.jpg", "A welcome email", "Welcome series"],
            ["proof-launch.jpg", "A product launch email", "Product launch"],
          ].map(([f, alt, cap]) => `<a href="${ME.work}" style="display:block;text-decoration:none;">${pic(f, alt, 152, 250)}</a>${text(cap, { font: SANS, size: 13, lh: 18, color: C.ink, weight: 600, mt: 8 })}`),
          { gap: 12, valign: "top" },
        ),
      ),
      checks(["Hand-coded HTML", "Klaviyo-ready blocks", "Gmail, Outlook, Apple Mail, Yahoo", "Phone and desktop"]),
      strong("Would a template set for {{company}} help your team? Reply and I'll send a short plan."),
      button({ label: "See all designs &rarr;", href: ME.work, bg: C.ink, color: C.white, font: SANS, radius: 24, width: 200, height: 48, size: 15 }),
      ...sign(),
    ],
    text: () => [
      "Hi {{firstName}},",
      "{{opener}} Every send goes out faster when it starts from on-brand templates your team can rearrange.",
      "That's what I design and build. Three recent emails (a seasonal sale, a welcome series and a product launch):",
      ME.work,
      "Hand-coded HTML, Klaviyo-ready blocks, tested in Gmail, Outlook, Apple Mail and Yahoo, on phone and desktop.",
      "Would a template set for {{company}} help your team? Reply and I'll send a short plan.",
    ],
  },
  {
    slug: "t3-before-after",
    name: "03 Before / after",
    audience: "USA Hot 100, then everyone else",
    subject: "A free email rebuild for {{company}}",
    preheader: "Same message, before and after. Pick any recent send and I'll do the same.",
    replyLabel: "Yes, rebuild one &rarr;",
    replyBody: "Hi Anant,\n\nYes, please rebuild one of our emails.\n\nThe email (a link, or I'll forward it): \n\nThanks,\n",
    blocks: (reply) => [
      hi(),
      P("{{opener}} Here's the kind of change I make. Same message, same offer:"),
      panel(
        cells(
          [
            [pill("Before", C.line, C.ink2), pic("before.jpg", "The sale as a plain-text email", 234, 320)],
            [pill("After", C.violet, C.white), pic("after.jpg", "The same sale as a designed email with a photo, products and a discount code", 234, 320)],
          ].map(([p, img]) => `${p}${gap(8)}${img}`),
          { gap: 12, valign: "top" },
        ),
      ),
      text("Brookfold winter sale, from my portfolio: hand-coded, Klaviyo-ready, tested in Gmail, Outlook, Apple Mail and Yahoo.", { font: SANS, size: 13, lh: 20, color: C.ink3 }),
      strong("Send me {{rebuild}} and I'll rebuild it the same way, free, so you can judge the work before you spend anything."),
      button({ label: "Yes, rebuild one &rarr;", href: reply, bg: C.lime, color: C.ink, font: SANS, radius: 24, width: 210, height: 48, size: 15 }),
      ...sign(),
    ],
    text: () => [
      "Hi {{firstName}},",
      "{{opener}} Here's the kind of change I make. Same message, same offer:",
      `Before and after: ${ME.work}`,
      "Send me {{rebuild}} and I'll rebuild it the same way, free, so you can judge the work before you spend anything. Just reply to this email.",
    ],
  },
  {
    slug: "t4-design-desk",
    name: "04 The design desk",
    audience: "Brands hiring now",
    subject: "Email design while {{company}} hires",
    preheader: "Design and build on a flexible contract, instead of another hire.",
    replyLabel: "Send a brief &rarr;",
    replyBody: "Hi Anant,\n\nHere's our next campaign.\n\nWhat it's for: \nWhen it goes out: \nBrand files or a recent email: \n\nThanks,\n",
    blocks: (reply) => [
      hi(),
      P("{{opener}} Until that hire is up to speed, every campaign still needs designing and building, and that usually lands on you."),
      panel(
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle">${text("&#9679;&nbsp; EMAIL DESIGN DESK", { font: SANS, size: 12, lh: 16, color: C.lime, weight: 700, ls: "1.4px" })}</td>
<td valign="middle" align="right">${text("for {{company}}", { font: SANS, size: 13, lh: 18, color: C.soft, weight: 600, align: "right" })}</td>
</tr></table>
${text(`Your next sends, <span style="font-family:${SERIF};font-style:italic;font-weight:400;color:${C.lime};">designed and built.</span>`, { font: SANS, size: 28, lh: 34, color: C.white, weight: 600, ls: "-0.7px", mt: 16 })}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:18px 0 0 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px dashed #4A4570;font-size:0;line-height:0;height:1px;">&nbsp;</td></tr></table></td></tr></table>
${[
  "Campaign and flow emails, designed for your brand",
  "Hand-coded and set up as Klaviyo templates your team can reuse",
  "Checked in Gmail, Outlook, Apple Mail and Yahoo, on phone and desktop",
  "A flexible contract instead of a new hire",
]
  .map((s) => text(`<span style="color:${C.lime};font-weight:700;">&#10003;</span>&nbsp;&nbsp;${esc(s)}`, { font: SANS, size: 15, lh: 22, color: "#E7E5F7", mt: 12 }))
  .join("\n")}
${gap(20)}
${button({ label: "Send a brief &rarr;", href: reply, bg: C.lime, color: C.ink, font: SANS, radius: 24, width: 180, height: 48, size: 15 })}`,
        { bg: C.night2, border: "", radius: 22, pad: "28px", extraStyle: `background-image:linear-gradient(135deg,#2A1F86 0%,${C.night2} 55%,${C.night} 100%);` },
      ),
      strong("Want me to take your next campaign? Reply with the brief, or a link to the last email you sent."),
      ...sign(),
    ],
    text: () => [
      "Hi {{firstName}},",
      "{{opener}} Until that hire is up to speed, every campaign still needs designing and building, and that usually lands on you.",
      "An email design desk for {{company}}:",
      "- Campaign and flow emails, designed for your brand\n- Hand-coded and set up as Klaviyo templates your team can reuse\n- Checked in Gmail, Outlook, Apple Mail and Yahoo, on phone and desktop\n- A flexible contract instead of a new hire",
      "Want me to take your next campaign? Reply with the brief, or a link to the last email you sent.",
      `My work: ${ME.work}`,
    ],
  },
  {
    slug: "t5-white-label",
    name: "05 White-label",
    audience: "Agencies",
    subject: "Overflow design and build for {{company}}",
    preheader: "White-label: your name on it, I design and code it.",
    replyLabel: "Send a trial brief &rarr;",
    replyBody: "Hi Anant,\n\nHere's a trial brief.\n\nThe client and what the email is for: \nBrand files: \nDeadline: \n\nThanks,\n",
    blocks: (reply) => [
      hi(),
      P("{{opener}} In a busy month, design and build is usually the first queue to back up."),
      P("I'm an email designer and developer, and I work white-label for agencies. Your name stays on everything, and I never talk to your clients."),
      panel(
        cells(
          [
            ["01", "You send the brief", "Copy, brand files and any templates the client already has."],
            ["02", "I design and code it", "In the client's brand, tested in Gmail, Outlook, Apple Mail and Yahoo."],
            ["03", "You ship it as {{company}}", "Klaviyo-ready templates, handed back to your team."],
          ].map(
            ([n, t, d]) =>
              `${text(n, { font: SERIF, size: 34, lh: 36, color: C.violet, italic: true })}
${text(t, { font: SANS, size: 15, lh: 20, color: C.ink, weight: 700, mt: 6 })}
${text(esc(d), { font: SANS, size: 13, lh: 19, color: C.ink2, mt: 6 })}`,
          ),
          { gap: 14, valign: "top" },
        ),
        { pad: "20px 18px" },
      ),
      strong("Could I take one overflow job as a trial? Send me the next brief that's waiting."),
      button({ label: "Send a trial brief &rarr;", href: reply, bg: C.ink, color: C.white, font: SANS, radius: 24, width: 220, height: 48, size: 15 }),
      P(`My work: ${a(ME.work, ME.workLabel, "text-decoration:underline;")}`),
      ...sign(),
    ],
    text: () => [
      "Hi {{firstName}},",
      "{{opener}} In a busy month, design and build is usually the first queue to back up.",
      "I'm an email designer and developer, and I work white-label for agencies. Your name stays on everything, and I never talk to your clients.",
      "1. You send the brief: copy, brand files and any templates the client already has.\n2. I design and code it: in the client's brand, tested in Gmail, Outlook, Apple Mail and Yahoo.\n3. You ship it as {{company}}: Klaviyo-ready templates, handed back to your team.",
      "Could I take one overflow job as a trial? Send me the next brief that's waiting.",
      `My work: ${ME.work}`,
    ],
  },
];

const replyMailto = (t) => {
  const q = (s) => encodeURIComponent(s.replace(/\r?\n/g, "\r\n"));
  return `mailto:${ME.email}?subject=${q(`Re: ${t.subject}`)}${t.replyBody ? `&body=${q(t.replyBody)}` : ""}`;
};

const plain = (t) =>
  [...t.text(), "", "Anant", "", "--", ME.name, ME.role, `${ME.websiteLabel} | ${ME.email}`, ME.postalAddress].join("\n\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";

mkdirSync(dist, { recursive: true });
for (const t of TEMPLATES) {
  const standalone = frame(t, t.blocks(esc(replyMailto(t))));
  const carouselabs = frame(t, t.blocks("__REPLY_LINK__"));
  writeFileSync(path.join(dist, `${t.slug}.html`), standalone);
  writeFileSync(path.join(dist, `${t.slug}.carouselabs.html`), carouselabs);
  writeFileSync(path.join(dist, `${t.slug}.txt`), plain(t));
  if (t.replyBody) writeFileSync(path.join(dist, `${t.slug}.reply.txt`), t.replyBody);
  writeFileSync(path.join(dist, `${t.slug}.meta.json`), JSON.stringify({ name: t.name, audience: t.audience, subject: t.subject, preheader: t.preheader }, null, 2));
  console.log(`${t.slug}: ${(Buffer.byteLength(carouselabs) / 1024).toFixed(1)} KB · "${t.subject}"`);
}
