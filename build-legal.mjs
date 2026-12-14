import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

const site = process.cwd();
const docs = "C:/Users/matteo.claude/documents/dev/projects/buzalert/docs/legal";
const out = path.join(site, "legal");
fs.mkdirSync(out, { recursive: true });

const config = {
  operator: "Team BeDevMI",
  address: "Merelbeke-Melle, East-Flanders, Belgium",
  email: "bedevmi@gmail.com",
  date: "5 December 2026",
};

function publicText(markdown) {
  let text = markdown
    .replace(/ \(DRAFT\)/g, "")
    .replace(/ \(ONTWERP\)/g, "")
    .replace(/ \(PROJET\)/g, "")
    .replace(/Version: self-review draft, 5 December 2026\./g, "Version 1.0, 5 December 2026.")
    .replace(/Versie: zelfcontrolemodel,/g, "Versie 1.0,")
    .replace(/Version: projet d'auto-évaluation,/g, "Version 1.0,")
    .replace(/\[LEGAL ENTITY \/ TEAM NAME\]/g, config.operator)
    .replace(/\[LEGAL ENTITY\]/g, config.operator)
    .replace(/\[ADDRESS\]/g, config.address)
    .replace(/\[PRIVACY EMAIL\]/g, config.email)
    .replace(/\[CONTACT EMAIL\]/g, config.email)
    .replace(/\[DATE\]/g, config.date)
    .replace(/\[COURT DISTRICT\]/g, "Ghent, Belgium");
  // Drop the internal status paragraph; the page keeps the "Last updated" line.
  text = text.replace(/^(Status|Statut):[\s\S]*?\n\n/m, "");
  // The public page keeps the policy, not the internal reviewer checklist.
  text = text.replace(
    /^##\s+(17\.|Open items|Openstaande punten|Points restants|Remaining owner)[\s\S]*$/mi,
    "",
  );
  return text;
}

function page({ title, description, sections, active }) {
  const nav = [
    ["privacy", "Privacy", "Privacy"],
    ["terms", "Terms", "Voorwaarden"],
    ["licenses", "Licenses", "Licenties"],
    ["delete-account", "Delete account", "Account verwijderen"],
  ]
    .map(([slug, en, nl]) => {
      const label = slug === active ? `<strong>${en}</strong>` : `<a href="/legal/${slug}">${en}</a>`;
      return `<a href="/legal/${slug}" class="nav-${slug}">${label}</a>`;
    })
    .join("");

  const langOptions = sections
    .map((s) => `<option value="${s.lang}">${s.label}</option>`)
    .join("");

  const bodies = sections
    .map(
      (s) =>
        `<section class="legal-doc" data-lang="${s.lang}"${s.lang === "en" ? "" : " hidden"}>\n${s.html}\n</section>`,
    )
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title} · BuzAlert</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#12141c">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%237c5cff'/%3E%3Cstop offset='1' stop-color='%2300d4ff'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='14' fill='url(%23g)'/%3E%3Cpath d='M32 14a12 12 0 0 0-12 12c0 14-6 18-6 18h36s-6-4-6-18a12 12 0 0 0-12-12zM28 48a4 4 0 0 0 8 0' fill='white'/%3E%3C/svg%3E">
<link rel="stylesheet" href="/legal/legal.css">
</head>
<body>
<header>
  <a class="brand" href="/">BuzAlert</a>
  <nav>${nav}</nav>
  <label class="lang"><span class="sr">Language</span>
    <select id="lang-select">${langOptions}</select>
  </label>
</header>
<main>
${bodies}
</main>
<footer>
  <span>© ${new Date().getFullYear()} Team BeDevMI</span>
  <span><a href="/legal/privacy">Privacy</a> · <a href="/legal/terms">Terms</a> · <a href="/legal/licenses">Licenses</a> · <a href="/legal/delete-account">Delete account</a></span>
</footer>
<script>
(function () {
  var select = document.getElementById('lang-select');
  var docs = Array.prototype.slice.call(document.querySelectorAll('.legal-doc'));
  function apply(lang) {
    var supported = docs.some(function (d) { return d.dataset.lang === lang; });
    if (!supported) lang = 'en';
    docs.forEach(function (d) { d.hidden = d.dataset.lang !== lang; });
    select.value = lang;
    document.documentElement.lang = lang;
  }
  var saved = null;
  try { saved = localStorage.getItem('ba_lang'); } catch (e) {}
  var query = new URLSearchParams(location.search).get('lang');
  var browser = (navigator.language || 'en').slice(0, 2);
  apply(query || saved || browser || 'en');
  select.addEventListener('change', function () {
    apply(select.value);
    try { localStorage.setItem('ba_lang', select.value); } catch (e) {}
    var url = new URL(location.href);
    url.searchParams.set('lang', select.value);
    history.replaceState(null, '', url);
  });
})();
</script>
</body>
</html>`;
}

function read(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
}

function sectionsFor(base, fallbackTitle) {
  const files = [
    ["en", "English", base.en],
    ["nl", "Nederlands", base.nl],
    ["fr", "Français", base.fr],
  ];
  return files
    .map(([lang, label, file]) => {
      const md = file ? read(file) : null;
      if (!md) return null;
      return { lang, label, html: marked.parse(publicText(md)) };
    })
    .filter(Boolean);
}

const privacy = sectionsFor({
  en: path.join(docs, "PRIVACY-POLICY-DRAFT.md"),
  nl: path.join(docs, "PRIVACY-POLICY-NL.md"),
  fr: path.join(docs, "PRIVACY-POLICY-FR.md"),
});
const terms = sectionsFor({
  en: path.join(docs, "TERMS-DRAFT.md"),
  nl: path.join(docs, "TERMS-NL.md"),
  fr: path.join(docs, "TERMS-FR.md"),
});
const licenses = sectionsFor({
  en: path.join(docs, "LICENSING.md"),
});

const deleteSections = [
  {
    lang: "en",
    label: "English",
    html: `<h1>Delete your BuzAlert account and data</h1>
<p>You can delete your account and app data yourself. You do not need to email us.</p>
<h2>In the app</h2>
<ol><li>Open BuzAlert.</li><li>Open <strong>Settings → Account</strong>.</li><li>Tap <strong>Delete account</strong> and confirm.</li></ol>
<p>This permanently deletes your account, alerts, confirmations, reports, reviews, followed stops, zones, notification preferences and push tokens. Pseudonymous moderation audit records may remain for up to 12 months for safety and accountability.</p>
<h2>If you no longer have the app</h2>
<p>Email <a href="mailto:${config.email}">${config.email}</a> from the email address linked to your account, with the subject “Delete account”. We will delete the account and data within 30 days and confirm by email. Anonymous accounts without a linked email can only be deleted from the app because we cannot identify the owner from an email.</p>
<h2>What remains</h2>
<p>Data on your device (settings, cached map tiles) is removed when you uninstall the app or clear its storage. We may keep a moderation record or a record needed for an ongoing investigation or legal claim for the period described in the privacy policy.</p>`,
  },
  {
    lang: "nl",
    label: "Nederlands",
    html: `<h1>Je BuzAlert-account en gegevens verwijderen</h1>
<p>Je kan je account en appgegevens zelf verwijderen. Je hoeft ons daarvoor geen e-mail te sturen.</p>
<h2>In de app</h2>
<ol><li>Open BuzAlert.</li><li>Open <strong>Instellingen → Account</strong>.</li><li>Tik op <strong>Account verwijderen</strong> en bevestig.</li></ol>
<p>Dit verwijdert permanent je account, meldingen, bevestigingen, rapporten, reviews, gevolgde haltes, zones, meldingsinstellingen en push-tokens. Pseudonieme moderatie-auditregels kunnen tot 12 maanden bewaard blijven voor veiligheid en verantwoording.</p>
<h2>Als je de app niet meer hebt</h2>
<p>Mail vanaf het e-mailadres dat aan je account gekoppeld is naar <a href="mailto:${config.email}">${config.email}</a> met als onderwerp “Account verwijderen”. We verwijderen je account en gegevens binnen 30 dagen en bevestigen dat per e-mail. Anonieme accounts zonder gekoppeld e-mailadres kunnen alleen in de app verwijderd worden, omdat we de eigenaar niet via e-mail kunnen identificeren.</p>
<h2>Wat blijft er?</h2>
<p>Gegevens op je toestel (instellingen, kaartcache) verdwijnen wanneer je de app verwijdert of de opslag wist. Een moderatierecord of een record dat nodig is voor een lopend onderzoek of een juridische claim kan bewaard blijven voor de periode die in het privacybeleid staat.</p>`,
  },
  {
    lang: "fr",
    label: "Français",
    html: `<h1>Supprimer votre compte et vos données BuzAlert</h1>
<p>Vous pouvez supprimer vous-même votre compte et vos données. Vous ne devez pas nous envoyer d’e-mail.</p>
<h2>Dans l’application</h2>
<ol><li>Ouvrez BuzAlert.</li><li>Ouvrez <strong>Paramètres → Compte</strong>.</li><li>Appuyez sur <strong>Supprimer le compte</strong> et confirmez.</li></ol>
<p>Cela supprime définitivement votre compte, alertes, confirmations, signalements, avis, arrêts suivis, zones, préférences de notification et jetons push. Des lignes d’audit de modération pseudonymes peuvent être conservées jusqu’à 12 mois pour la sécurité et la responsabilité.</p>
<h2>Si vous n’avez plus l’application</h2>
<p>Envoyez un e-mail depuis l’adresse liée à votre compte à <a href="mailto:${config.email}">${config.email}</a> avec l’objet « Supprimer le compte ». Nous supprimerons le compte et les données dans les 30 jours et confirmerons par e-mail. Les comptes anonymes sans adresse e-mail liée ne peuvent être supprimés que dans l’application, car nous ne pouvons pas identifier le propriétaire par e-mail.</p>
<h2>Ce qui reste</h2>
<p>Les données sur votre appareil (réglages, cache de la carte) disparaissent lorsque vous désinstallez l’application ou effacez son stockage. Un enregistrement de modération ou un enregistrement nécessaire à une enquête en cours ou à une réclamation juridique peut être conservé pendant la période indiquée dans la politique de confidentialité.</p>`,
  },
];

fs.writeFileSync(
  path.join(out, "privacy.html"),
  page({ title: "Privacy policy", description: "How BuzAlert handles data.", sections: privacy, active: "privacy" }),
);
fs.writeFileSync(
  path.join(out, "terms.html"),
  page({ title: "Terms of use", description: "The rules for using BuzAlert.", sections: terms, active: "terms" }),
);
fs.writeFileSync(
  path.join(out, "licenses.html"),
  page({ title: "Licenses and attribution", description: "Open data and software licenses used by BuzAlert.", sections: licenses, active: "licenses" }),
);
fs.writeFileSync(
  path.join(out, "delete-account.html"),
  page({ title: "Delete account", description: "Delete your BuzAlert account and data.", sections: deleteSections, active: "delete-account" }),
);

console.log("Generated legal pages:", fs.readdirSync(out).join(", "));
