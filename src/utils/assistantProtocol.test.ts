import { describe, expect, it } from 'vitest';
import { parseServerMessage, serializeClientMessage } from './assistantProtocol';

describe('assistantProtocol', () => {
  it('lit les messages du service et renomme les champs en camelCase', () => {
    expect(parseServerMessage('{"type":"hello","protocol":1}')).toEqual({ type: 'hello', protocol: 1 });
    expect(parseServerMessage('{"type":"reply_rate","id":3,"chars_per_s":42.5}')).toEqual({ type: 'reply_rate', id: 3, charsPerS: 42.5 });
    expect(
      parseServerMessage(
        '{"type":"machine","gpu":null,"stt_model":"small","stt_device":"cuda/int8","tts":"piper","llm":"Qwen3","llm_offload":"29 couches"}',
      ),
    ).toEqual({
      type: 'machine',
      gpu: null,
      sttModel: 'small',
      sttDevice: 'cuda/int8',
      tts: 'piper',
      llm: 'Qwen3',
      llmOffload: '29 couches',
    });
  });

  it('lit le titre phrase par phrase et en entier', () => {
    expect(parseServerMessage('{"type":"reply_speech_delta","id":2,"text":"Bonjour. "}')).toEqual({
      type: 'reply_speech_delta',
      id: 2,
      text: 'Bonjour. ',
    });
    expect(parseServerMessage('{"type":"reply_speech","id":2,"text":"Bonjour."}')).toEqual({
      type: 'reply_speech',
      id: 2,
      text: 'Bonjour.',
    });
  });

  it('ignore un type inconnu, un JSON invalide ou un objet sans type (rétrocompatibilité)', () => {
    expect(parseServerMessage('{"type":"futur","x":1}')).toBeNull();
    expect(parseServerMessage('pas du json')).toBeNull();
    expect(parseServerMessage('[1,2]')).toBeNull();
    expect(parseServerMessage('{"id":1}')).toBeNull();
    expect(parseServerMessage(42)).toBeNull();
  });

  it('ignore les champs inconnus et remplace les champs manquants ou mal typés par des valeurs neutres', () => {
    expect(parseServerMessage('{"type":"mic","level":"fort","extra":true}')).toEqual({
      type: 'mic',
      level: 0,
      paused: false,
      problem: '',
      echo: '',
    });
    expect(parseServerMessage({ type: 'reply_done', id: 2 })).toEqual({ type: 'reply_done', id: 2, error: '' });
  });

  it('refuse une phase de démarrage inconnue', () => {
    expect(parseServerMessage('{"type":"status","phase":"loading_tts","detail":"x"}')).toEqual({
      type: 'status',
      phase: 'loading_tts',
      detail: 'x',
    });
    expect(parseServerMessage('{"type":"status","phase":"bizarre"}')).toBeNull();
  });

  it('sérialise les messages envoyés au service', () => {
    expect(JSON.parse(serializeClientMessage({ type: 'ask', text: 'Bonjour' }))).toEqual({ type: 'ask', text: 'Bonjour' });
    expect(serializeClientMessage({ type: 'shutdown' })).toBe('{"type":"shutdown"}');
  });
});

describe('assistantProtocol : contexte et niveaux de la voix', () => {
  it('lit le compteur de contexte', () => {
    expect(parseServerMessage('{"type":"context","used":420,"total":2900,"window":8192,"full":false}')).toEqual({
      type: 'context',
      used: 420,
      total: 2900,
      window: 8192,
      full: false,
    });
    expect(parseServerMessage('{"type":"context","used":"x"}')).toEqual({ type: 'context', used: 0, total: 0, window: 0, full: false });
  });

  it('lit les niveaux de la voix, bornés entre 0 et 1, et tolère un champ absent ou faux', () => {
    expect(parseServerMessage('{"type":"speech_levels","bands":[0,0.5,2,-1,"x"]}')).toEqual({
      type: 'speech_levels',
      bands: [0, 0.5, 1, 0, 0],
    });
    expect(parseServerMessage('{"type":"speech_levels"}')).toEqual({ type: 'speech_levels', bands: [] });
    expect(parseServerMessage('{"type":"speech_levels","bands":3}')).toEqual({ type: 'speech_levels', bands: [] });
  });
});
