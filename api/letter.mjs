export async function POST(request) {
  const options = { headers: { 'Cache-Control': 'no-store' } };
  const input = await request.json().catch(() => null);
  const recipient = typeof input?.recipient === 'string'
    ? input.recipient.normalize('NFC').trim().replace(/ +/g, ' ')
    : '';

  if (recipient.length > 100 || !/^[\p{L}\p{M}\p{N} .,'’()&–—/-]+$/u.test(recipient) || !/\p{L}/u.test(recipient)) {
    return Response.json({ error: 'Vui lòng nhập tên đơn vị hợp lệ, tối đa 100 ký tự.' }, { ...options, status: 400 });
  }

  return Response.json({
    salutation: `Kính gửi Ban Lãnh đạo cùng toàn thể cán bộ, chiến sĩ ${recipient},`,
  }, options);
}
