/**
 * CloudSentinel AI — Backend API Client
 *
 * Security Principle:
 * - Zero API keys or cloud credentials live in frontend code.
 * - All Gemini AI, AWS CloudWatch/Config/Security Hub, and MySQL queries
 *   route through the Spring Boot backend (/api/v1/*).
 * - When the backend is unreachable (standalone preview), requests fall back
 *   transparently to clearly labeled DEMO DATA.
 */

import { generateDemoAssistantReply } from '../data/demoData';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';

export interface BackendHealthStatus {
  mode: 'live' | 'demo';
  backendReachable: boolean;
  aiEngineReachable: boolean;
  geminiConfigured: boolean;
  message: string;
}

export async function checkBackendHealth(): Promise<BackendHealthStatus> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1400);
    const res = await fetch(`${API_BASE}/health`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return {
      mode: 'live',
      backendReachable: true,
      aiEngineReachable: Boolean(data.aiEngineUp),
      geminiConfigured: Boolean(data.geminiConfigured),
      message: 'Connected to Spring Boot API',
    };
  } catch {
    return {
      mode: 'demo',
      backendReachable: false,
      aiEngineReachable: false,
      geminiConfigured: false,
      message: 'Running with realistic simulated Demo Telemetry (no backend detected)',
    };
  }
}

export async function askSentinelAI(
  prompt: string,
  history: { role: 'user' | 'assistant'; content: string }[]
): Promise<{
  content: string;
  provider: 'Demo Intelligence Engine' | 'Gemini API (Backend Proxy)';
  confidence: number;
  tags: string[];
}> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${API_BASE}/assistant/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, history }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return {
      content: data.reply,
      provider: 'Gemini API (Backend Proxy)',
      confidence: data.confidence ?? 95,
      tags: data.tags ?? ['Gemini', 'Live Backend'],
    };
  } catch {
    const fallback = generateDemoAssistantReply(prompt);
    return {
      ...fallback,
      provider: 'Demo Intelligence Engine',
    };
  }
}

export function downloadCsv(filename: string, rows: Record<string, string | number>[]): void {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const csv = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => escapeCell(r[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
