import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { GoogleAuth } from 'google-auth-library';

const siteUrl = 'https://baoorigin.com/';
const sitemapUrl = 'https://baoorigin.com/sitemap.xml';
const credentialName = 'baoorigin-search-console';
const credentialFile = path.join(
  os.homedir(),
  '.local/share/openclaw/credentials/baoorigin-search-console.cred',
);
const siteVerificationBase = 'https://www.googleapis.com/siteVerification/v1';
const searchConsoleBase = 'https://searchconsole.googleapis.com';

function loadCredentials() {
  const raw = execFileSync(
    'systemd-creds',
    [
      'decrypt',
      '--user',
      `--name=${credentialName}`,
      credentialFile,
      '-',
    ],
    { encoding: 'utf8', maxBuffer: 1024 * 1024 },
  );
  return JSON.parse(raw);
}

async function getClient() {
  const auth = new GoogleAuth({
    credentials: loadCredentials(),
    scopes: [
      'https://www.googleapis.com/auth/siteverification',
      'https://www.googleapis.com/auth/webmasters',
    ],
  });
  return auth.getClient();
}

async function request(client, options) {
  const response = await client.request(options);
  return response.data;
}

async function getVerificationToken(client) {
  return request(client, {
    url: `${siteVerificationBase}/token`,
    method: 'POST',
    data: {
      site: { identifier: siteUrl, type: 'SITE' },
      verificationMethod: 'META',
    },
  });
}

async function verifySite(client) {
  return request(client, {
    url: `${siteVerificationBase}/webResource`,
    method: 'POST',
    params: { verificationMethod: 'META' },
    data: { site: { identifier: siteUrl, type: 'SITE' } },
  });
}

async function addSite(client) {
  return request(client, {
    url: `${searchConsoleBase}/webmasters/v3/sites/${encodeURIComponent(siteUrl)}`,
    method: 'PUT',
  });
}

async function submitSitemap(client) {
  return request(client, {
    url: `${searchConsoleBase}/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/sitemaps/${encodeURIComponent(sitemapUrl)}`,
    method: 'PUT',
  });
}

async function getStatus(client) {
  const sites = await request(client, {
    url: `${searchConsoleBase}/webmasters/v3/sites`,
  });
  let sitemaps = {};
  const hasSite = sites.siteEntry?.some((entry) => entry.siteUrl === siteUrl);
  if (hasSite) {
    sitemaps = await request(client, {
      url: `${searchConsoleBase}/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/sitemaps`,
    });
  }
  return { siteUrl, sites, sitemaps };
}

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

async function getQueries(client, days = 28) {
  const end = new Date();
  end.setUTCDate(end.getUTCDate() - 1);
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - Math.max(1, days - 1));
  return request(client, {
    url: `${searchConsoleBase}/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
    method: 'POST',
    data: {
      startDate: isoDate(start),
      endDate: isoDate(end),
      dimensions: ['query', 'page'],
      rowLimit: 25000,
      dataState: 'all',
    },
  });
}

const command = process.argv[2] || 'status';
const client = await getClient();

switch (command) {
  case 'verification-token': {
    const result = await getVerificationToken(client);
    console.log(result.token);
    break;
  }
  case 'verify': {
    console.log(JSON.stringify(await verifySite(client), null, 2));
    break;
  }
  case 'add-site': {
    await addSite(client);
    console.log(`Added ${siteUrl} to Search Console.`);
    break;
  }
  case 'submit-sitemap': {
    await submitSitemap(client);
    console.log(`Submitted ${sitemapUrl}.`);
    break;
  }
  case 'setup': {
    await verifySite(client);
    await addSite(client);
    await submitSitemap(client);
    console.log(JSON.stringify(await getStatus(client), null, 2));
    break;
  }
  case 'queries': {
    const days = Number.parseInt(process.argv[3] || '28', 10);
    console.log(JSON.stringify(await getQueries(client, days), null, 2));
    break;
  }
  case 'status': {
    console.log(JSON.stringify(await getStatus(client), null, 2));
    break;
  }
  default:
    throw new Error(
      'Unknown command. Use status, queries, verification-token, verify, add-site, submit-sitemap, or setup.',
    );
}
