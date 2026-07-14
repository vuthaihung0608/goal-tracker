'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, ArrowLeft } from 'lucide-react';

interface Props {
  params: Promise<{ id: string }>;
}

export default function EditSystem({ params }: Props) {
  const router = useRouter();
  const { id } = use(params);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    outcome: '',
    deadlineDays: 30,
    dailySystem: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/goals`)
      .then(res => res.json())
      .then(data => {
        const found = data.find((g: any) => g.id === id);
        if (found) {
          setFormData({
            outcome: found.outcome,
            deadlineDays: found.deadlineDays,
            dailySystem: found.dailySystem
          });
        }
        setLoading(false);
      });
  }, [id]);

  const handleNext = () => {
    if (step === 1 && !formData.outcome) return;
    if (step === 2 && formData.deadlineDays <= 0) return;
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.dailySystem) return;
    
    setIsSubmitting(true);
    
    try {
      const res = await fetch(`/api/goals/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      if (res.ok) {
        router.push('/');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="layout-container" style={{ textAlign: 'center', marginTop: '4rem' }}>Loading...</div>;
  }

  return (
    <div className="layout-container animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
        <button className="btn-secondary" onClick={() => router.push('/')} style={{ padding: '8px 12px' }}>
          <ArrowLeft size={18} />
        </button>
        <h1 style={{ marginLeft: '1rem' }}>Edit System</h1>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
          {[1, 2, 3].map((s) => (
            <div key={s} style={{ 
              width: '32%', 
              height: '4px', 
              background: s <= step ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)',
              borderRadius: '2px',
              transition: 'background var(--transition-normal)'
            }} />
          ))}
        </div>

        <form onSubmit={step === 3 ? handleSubmit : (e) => { e.preventDefault(); handleNext(); }}>
          {step === 1 && (
            <div className="animate-fade-in">
              <h2>Step 1: The Outcome</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>What is the ultimate goal you want to achieve?</p>
              
              <label className="form-label">Goal Title</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="e.g., Pass the CCNA exam"
                value={formData.outcome}
                onChange={(e) => setFormData({...formData, outcome: e.target.value})}
                autoFocus
                required
              />
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-in">
              <h2>Step 2: The Timeline</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>How many days until your deadline?</p>
              
              <label className="form-label">Days</label>
              <input 
                type="number" 
                className="input-field" 
                value={formData.deadlineDays}
                onChange={(e) => setFormData({...formData, deadlineDays: parseInt(e.target.value) || 0})}
                min="1"
                required
                autoFocus
              />
            </div>
          )}

          {step === 3 && (
            <div className="animate-fade-in">
              <h2>Step 3: The Daily System</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>What is the specific, actionable daily task required to reach this?</p>
              
              <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '1rem', borderRadius: '8px', borderLeft: '4px solid var(--accent-primary)', marginBottom: '1.5rem' }}>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  <strong>Tip:</strong> Most goals fail because they only track the outcome. By focusing on a daily repeatable habit, you guarantee progress.
                </p>
              </div>

              <label className="form-label">Daily Action</label>
              <textarea 
                className="input-field" 
                placeholder="e.g., Study 2 network concepts and do 1 packet tracer lab"
                value={formData.dailySystem}
                onChange={(e) => setFormData({...formData, dailySystem: e.target.value})}
                rows={3}
                required
                autoFocus
              />
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
            {step > 1 ? (
              <button type="button" className="btn-secondary" onClick={handleBack}>
                Back
              </button>
            ) : <div />}

            {step < 3 ? (
              <button type="submit" className="btn-primary" disabled={step === 1 && !formData.outcome}>
                Next <ChevronRight size={18} />
              </button>
            ) : (
              <button type="submit" className="btn-primary" disabled={!formData.dailySystem || isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
