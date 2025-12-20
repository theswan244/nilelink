export default function HealthCheck() {
  return new Response(JSON.stringify({ status: 'ok', service: 'landing' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
