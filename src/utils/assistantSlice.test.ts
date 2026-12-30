import { describe, expect, it, vi } from 'vitest';
import { answerSliceOrder, segmentsUnderThreshold, sliceWarning, type SliceFlow } from './assistantSlice';

const flow = (over: Partial<SliceFlow> = {}): SliceFlow => ({
  modelCount: () => 1,
  slice: vi.fn(() => false),
  isAsking: false,
  confirm: vi.fn(),
  cancel: vi.fn(),
  ...over,
});

describe('découpe demandée à l’Assistant', () => {
  it('pose la question quand la fenêtre d’avertissement s’ouvre', () => {
    const reply = vi.fn();
    answerSliceOrder('ask', flow({ slice: () => true }), reply);
    expect(reply).toHaveBeenCalledWith(sliceWarning(1), true);
  });

  it('garde toujours un segment de dépassement sur la jauge', () => {
    expect(segmentsUnderThreshold(200000, 100000, 24)).toBe(12);
    expect(segmentsUnderThreshold(100001, 100000, 24)).toBe(23);
  });

  it('accorde la phrase au nombre de modèles', () => {
    expect(sliceWarning(1)).toContain('contient un modèle volumineux');
    expect(sliceWarning(3)).toContain('contient des modèles volumineux');
  });

  it('lance sans question sous le seuil, et pas du tout sur un plateau vide', () => {
    const reply = vi.fn();
    answerSliceOrder('ask', flow(), reply);
    expect(reply).toHaveBeenLastCalledWith('Je lance la découpe du plateau.');
    const empty = flow({ modelCount: () => 0 });
    answerSliceOrder('ask', empty, reply);
    expect(empty.slice).not.toHaveBeenCalled();
  });

  it('confirme ou annule seulement tant que la fenêtre est ouverte', () => {
    const open = flow({ isAsking: true });
    answerSliceOrder('confirm', open, vi.fn());
    answerSliceOrder('cancel', open, vi.fn());
    expect(open.confirm).toHaveBeenCalledOnce();
    expect(open.cancel).toHaveBeenCalledOnce();
    const closed = flow();
    answerSliceOrder('confirm', closed, vi.fn());
    expect(closed.confirm).not.toHaveBeenCalled();
  });
});
