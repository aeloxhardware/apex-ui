import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

interface Request {
  frame: object | null;
  userGesture: boolean;
}
type Handler = (request: Request, answer: (streams: object) => void) => void;
const { allowLiveUi } = createRequire(import.meta.url)('./live-ui.cjs') as {
  allowLiveUi: (session: { setDisplayMediaRequestHandler: (handler: Handler) => void }, isApexPage: (frame: object) => boolean) => void;
};

describe('interface filmée par elle-même', () => {
  const [apex, other] = [{}, {}];
  const ask = (request: Request) => {
    let given: object = { none: true };
    allowLiveUi(
      { setDisplayMediaRequestHandler: (handler) => handler(request, (streams) => (given = streams)) },
      (frame) => frame === apex,
    );
    return given;
  };

  it('ne donne à la page d’Apex que sa propre image, sans le son', () => {
    expect(ask({ frame: apex, userGesture: true })).toEqual({ video: apex });
  });

  it('refuse toute autre page, et une demande sans geste', () => {
    expect(ask({ frame: other, userGesture: true })).toEqual({});
    expect(ask({ frame: null, userGesture: true })).toEqual({});
    expect(ask({ frame: apex, userGesture: false })).toEqual({});
  });
});
