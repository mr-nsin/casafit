import { normaliseEmail, normalisePhoneE164 } from '@casafit/shared';
// The same vectors run against the C# implementation in api/ (CasaFit.UnitTests).
import fixtures from '../../../shared/fixtures/identifiers.json';

type Vector = { name: string; input: string; expected?: string; rejected?: boolean };

function run(label: string, vectors: Vector[], normalise: (input: string) => string) {
  describe(label, () => {
    it.each(vectors)('$name', ({ input, expected, rejected }) => {
      if (rejected) {
        expect(() => normalise(input)).toThrow();
      } else {
        expect(normalise(input)).toBe(expected);
      }
    });
  });
}

describe('identifier normalisation (shared/fixtures/identifiers.json)', () => {
  run('phone', fixtures.phone, (v) => normalisePhoneE164(v));
  run('email', fixtures.email, (v) => normaliseEmail(v));
});
