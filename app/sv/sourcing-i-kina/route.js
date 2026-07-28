import landingPage from '../../../sv/sourcing-i-kina/index.html?raw';

export function GET() {
  return new Response(landingPage, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=3600',
    },
  });
}
