// ZAWN Technologies website Worker.
// - Keeps every existing URL exactly as Google knows it (.html pages stay .html).
// - zawntechnologies.com -> https://www.zawntechnologies.com (301), as on the old server.
// - Extensionless links (/contact) -> /contact.html (301) when that page exists.
// - /send.php and /app/* are passed to the app server (ORIGIN_HOST), so the contact
//   form, the 3 apps, their webhooks and cron URLs keep working unchanged.
// The Worker runs on routes; @ and www DNS records point at the app server, so a plain
// fetch(request) for those paths goes straight to that server.
const CANON = 'www.zawntechnologies.com';
const APPS_HOST = 'apps.zawntechnologies.com'; // proxied A record -> new apps server

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // cPanel (2083) and webmail (2096) on the server's own ports: pass straight through.
    if (url.port && url.port !== '443' && url.port !== '80') return fetch(request);

    if (url.hostname === 'zawntechnologies.com') {
      url.hostname = CANON;
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }

    const path = url.pathname;
    if (path.startsWith('/app/') || path === '/app') {
      // The 3 apps run on the new server (Awais-Server-Only) since 31 Dec 2026.
      return fetch(request, { cf: { resolveOverride: APPS_HOST } });
    }
    if (path === '/send.php') {
      // Contact form: handled by app/contact/send.php on the new apps server since 31 Dec 2026.
      const to = new URL('/app/contact/send.php', `https://${CANON}`);
      return fetch(new Request(to, request), { cf: { resolveOverride: APPS_HOST } });
    }

    if (path === '/' || path === '/index.html') {
      if (path === '/index.html') return Response.redirect(`https://${CANON}/`, 301);
      return env.ASSETS.fetch(new Request(new URL('/index.html', url), request));
    }

    const res = await env.ASSETS.fetch(request);
    if (res.status === 404 && !/\.[a-z0-9]+$/i.test(path)) {
      const clean = path.replace(/\/+$/, '');
      if (clean) {
        const probe = await env.ASSETS.fetch(new Request(new URL(clean + '.html', url), { method: 'HEAD' }));
        if (probe.status === 200) return Response.redirect(`https://${CANON}${clean}.html${url.search}`, 301);
      }
    }
    return res;
  },
};

async function toOrigin(request) {
  return fetch(request);
}
