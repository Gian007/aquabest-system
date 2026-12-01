import { useEffect, useState } from 'react';
import { supabaseUrl, testSupabaseConnection } from '../services/supabaseClient.js';

// Diagnostic page: open http://localhost:5173/aquabest-system/?view=dbtest
export default function SupabaseTest() {
  const [result, setResult] = useState(null);
  useEffect(() => {
    testSupabaseConnection().then(setResult);
  }, []);
  return (
    <main style={{ maxWidth: 640, margin: '48px auto', padding: 16, fontFamily: 'Inter, sans-serif' }}>
      <h1 style={{ fontSize: 22 }}>AquaBest Supabase Connection Check</h1>
      <p style={{ color: '#475569', fontSize: 13 }}>Project URL: <code>{supabaseUrl || '(not set)'}</code></p>
      {!result && <p>Checking live Supabase connection…</p>}
      {result && (
        <>
          <p style={{ color: result.ok && result.schemaReady ? '#15803d' : result.authOk ? '#b45309' : '#b91c1c', fontWeight: 600 }}>
            {result.message}
          </p>
          <ul>
            <li>Key type: <code>{result.keyType}</code></li>
            <li>Auth endpoint: {result.authOk ? `HTTP ${result.httpStatus || 200} OK` : 'unreachable / rejected'}</li>
            <li>Email login: {result.emailLoginEnabled ? 'enabled' : 'disabled'}</li>
            <li>Phone (SMS OTP) login: {result.phoneLoginEnabled ? 'enabled' : 'not enabled yet'}</li>
            <li>Schema ready: {result.schemaReady ? 'yes' : 'missing tables — run SQL setup script'}</li>
          </ul>
          {Array.isArray(result.tableChecks) && result.tableChecks.length > 0 && (
            <>
              <h2 style={{ fontSize: 16, marginTop: 18 }}>Table Probes</h2>
              <ul>
                {result.tableChecks.map((t) => (
                  <li key={t.table} style={{ marginBottom: 4 }}>
                    <code>{t.table}</code>: {t.ok ? `OK (HTTP ${t.status})` : t.error}
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </main>
  );
}
