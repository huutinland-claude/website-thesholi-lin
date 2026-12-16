// Vercel Serverless Function: POST /api/lead
'use strict';
const { handleLead } = require('../lib/lead-core');

function clientIp(req) {
  const xf = (req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return xf || req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress) || '';
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'Method not allowed' }); }
  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = Object.fromEntries(new URLSearchParams(body)); } }
  const isHtmlForm = (req.headers['content-type'] || '').includes('application/x-www-form-urlencoded');
  const result = await handleLead({ body, ip: clientIp(req), ua: req.headers['user-agent'] || '', origin: req.headers.origin || '' });
  if (isHtmlForm) { // trình duyệt tắt JavaScript
    res.statusCode = 303;
    res.setHeader('Location', result.json.ok ? '/cam-on' : '/?loi=1#dang-ky');
    return res.end();
  }
  return res.status(result.status).json(result.json);
};
