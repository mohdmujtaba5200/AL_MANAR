'use client';
import { useState } from 'react';
import { CFG } from '@/lib/config';

// Saves the email in the "Subscribers" table. The AWS code loads only when someone submits.
export default function Newsletter() {
  const [msg, setMsg] = useState('');

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    const email = form.email.value.trim().toLowerCase();
    if (form.website.value) return; // hidden field: only bots fill it in
    if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg('Please enter a valid email address.');
    setMsg('Subscribing…');
    try {
      const { guestDb } = await import('@/lib/aws');
      await guestDb().put({ TableName: CFG.tables.subscribers, Item: { email, at: new Date().toISOString() }, ConditionExpression: 'attribute_not_exists(email)' });
      setMsg('Thank you. You are subscribed.');
      form.reset();
    } catch (err) {
      setMsg(err.name === 'ConditionalCheckFailedException' ? 'You are already subscribed.' : 'Could not subscribe right now. Please try again.');
    }
  }

  return (
    <form className="nl" onSubmit={submit}>
      <label className="sr" htmlFor="nl-email">Email address</label>
      <input id="nl-email" name="email" type="email" placeholder="you@example.com" required autoComplete="email" />
      <input name="website" className="sr" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="btn">Subscribe</button>
      <p className="ui" role="status">{msg}</p>
    </form>
  );
}
