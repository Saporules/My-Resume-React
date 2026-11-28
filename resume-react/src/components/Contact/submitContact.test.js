import { submitContact, validateContact } from './submitContact';

const input = { name: 'Ana Recruiter', email: 'ana@example.com', message: 'Hi Asaf', botcheck: false };
const respond = (body, ok = true) => vi.fn().mockResolvedValue({ ok, json: async () => body });

describe('submitContact', () => {
  test('posts the message to contact.php as form fields and reports success', async () => {
    const fetchImpl = respond({ ok: true });
    await expect(submitContact(input, { fetchImpl })).resolves.toEqual({ ok: true });

    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe('/contact.php');
    expect(init.method).toBe('POST');
    expect(init.headers).toEqual({ Accept: 'application/json' });
    expect(Object.fromEntries(init.body)).toEqual({
      name: 'Ana Recruiter',
      email: 'ana@example.com',
      message: 'Hi Asaf',
    });
  });

  test('sends the honeypot only when a bot ticked it', async () => {
    const fetchImpl = respond({ ok: true });
    await submitContact({ ...input, botcheck: true }, { fetchImpl });
    expect(fetchImpl.mock.calls[0][1].body.get('botcheck')).toBe('1');
  });

  test('reports failure when the script says ok: false', async () => {
    const fetchImpl = respond({ ok: false });
    await expect(submitContact(input, { fetchImpl })).resolves.toEqual({ ok: false });
  });

  test('reports failure on a non-OK HTTP response', async () => {
    const fetchImpl = respond({ ok: true }, false);
    await expect(submitContact(input, { fetchImpl })).resolves.toEqual({ ok: false });
  });

  test('reports failure when the response is not JSON (PHP not running)', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => { throw new SyntaxError('Unexpected token <'); },
    });
    await expect(submitContact(input, { fetchImpl })).resolves.toEqual({ ok: false });
  });

  test('reports failure when the network request rejects', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(submitContact(input, { fetchImpl })).resolves.toEqual({ ok: false });
  });
});

describe('validateContact', () => {
  test('flags empty and malformed fields', () => {
    expect(validateContact({ name: '', email: 'x', message: '   ' })).toEqual({
      name: 'required',
      email: 'email',
      message: 'required',
    });
  });

  test('flags a missing email as required', () => {
    expect(validateContact({ name: 'A', email: ' ', message: 'B' })).toEqual({ email: 'required' });
  });

  test('accepts valid input', () => {
    expect(validateContact({ name: 'A', email: 'a@b.co', message: 'B' })).toEqual({});
  });
});
