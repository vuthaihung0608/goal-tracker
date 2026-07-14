'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Webhook } from 'lucide-react';

export default function SettingsPage() {
  const router = useRouter();
  const [webhookUrl, setWebhookUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => {
        if (data.discordWebhookUrl) {
          setWebhookUrl(data.discordWebhookUrl);
        }
      });
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ discordWebhookUrl: webhookUrl })
      });
      if (res.ok) {
        setMessage({ text: 'Settings saved successfully!', type: 'success' });
      } else {
        setMessage({ text: 'Failed to save settings.', type: 'error' });
      }
    } catch (e) {
      setMessage({ text: 'Error saving settings.', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTest = async () => {
    setIsTesting(true);
    setMessage(null);
    try {
      // First save to ensure the backend uses the latest URL in the input field
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ discordWebhookUrl: webhookUrl })
      });

      const res = await fetch('/api/discord/test', {
        method: 'POST'
      });
      
      if (res.ok) {
        setMessage({ text: 'Test message sent to Discord successfully!', type: 'success' });
      } else {
        const errorData = await res.json();
        setMessage({ text: errorData.error || 'Failed to send test message.', type: 'error' });
      }
    } catch (e) {
      setMessage({ text: 'Error sending test message.', type: 'error' });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="layout-container animate-fade-in" style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '3rem' }}>
        <button className="btn-secondary" onClick={() => router.push('/')} style={{ padding: '8px 12px', background: 'transparent', border: 'none' }}>
          <ArrowLeft size={20} />
        </button>
        <div style={{ marginLeft: '1rem' }}>
          <h1>Settings</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Configure your application preferences.</p>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.5rem', color: 'var(--accent-primary)' }}>
          <Webhook size={24} /> <h2>Discord Integration</h2>
        </div>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          Set up a Discord webhook to receive daily reminders about your uncompleted daily systems.
        </p>

        <label className="form-label">Discord Webhook URL</label>
        <input 
          type="text" 
          className="input-field" 
          placeholder="https://discord.com/api/webhooks/..."
          value={webhookUrl}
          onChange={(e) => setWebhookUrl(e.target.value)}
          style={{ marginBottom: '2rem' }}
        />

        {message && (
          <div style={{ 
            padding: '1rem', 
            borderRadius: 'var(--radius-md)', 
            marginBottom: '1.5rem', 
            background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            color: message.type === 'success' ? 'var(--accent-success)' : 'var(--accent-danger)',
            border: `1px solid ${message.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
          }}>
            {message.text}
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn-primary" onClick={handleSave} disabled={isSaving}>
            <Save size={18} /> {isSaving ? 'Saving...' : 'Save Settings'}
          </button>
          
          <button className="btn-secondary" onClick={handleTest} disabled={isTesting || !webhookUrl}>
            {isTesting ? 'Sending...' : 'Send Test Message'}
          </button>
        </div>
      </div>
    </div>
  );
}
